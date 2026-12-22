import { useCallback, useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import mermaid from 'mermaid';
import { toPng, toJpeg } from 'html-to-image';
import { ZoomIn, ZoomOut, Maximize2, Target, AlertCircle } from 'lucide-react';
import type { ThemeConfig } from '../utils/themes';
import type { BackgroundStyle } from '../utils/backgrounds';
import type { FontOption } from '../utils/fonts';
import { useLanguage } from '../contexts/LanguageContext';
import ColorPicker from './ColorPicker';
import AnnotationLayer from './AnnotationLayer';
import AnnotationColorPicker from './AnnotationColorPicker';
import Kbd from './Kbd';
import type { Annotation, AnnotationType, Point } from '../types/annotation';
import { trackEvent } from './GoogleAnalytics';
import { AnalyticsEvents } from '../hooks/useAnalytics';
import { useLongPress } from '../hooks/useLongPress';
import { mermaidIconsReady } from '../utils/mermaidIcons';
import { getArchitectureGroupStyles } from '../utils/architectureStyles';
import { getThemePalette } from '../utils/themePalette';
import { embedAnnotations } from '../utils/annotationExport';
import { buildFontCss } from '../utils/exportFonts';
import type { NodeColorMap } from '../utils/storage';
import { applyPinch, clampScale, type PinchStart } from '../utils/viewport';

interface PreviewProps {
  code: string;
  themeConfig: ThemeConfig;
  customBackground?: BackgroundStyle;
  customFont?: FontOption;
  onCodeChange?: (code: string) => void;
  selectedTool: AnnotationType | 'select' | null;
  onSelectTool: (tool: AnnotationType | 'select') => void;
  annotations: Annotation[];
  onAnnotationsChange: React.Dispatch<React.SetStateAction<Annotation[]>>;
  nodeColors: NodeColorMap;
  onNodeColorsChange: React.Dispatch<React.SetStateAction<NodeColorMap>>;
  exportScale: number;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onSyntaxErrorChange?: (err: { line: number | null; message: string } | null) => void;
  onJumpToLine?: (line: number) => void;
}

export interface PreviewHandle {
  exportImage: (transparent: boolean) => Promise<void>;
  exportSvg: () => Promise<void>;
  copyImage: (transparent: boolean) => Promise<void>;
  renderAscii: () => Promise<string>;
  refresh: () => void;
}

// Initialize globally once
mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'loose',
  suppressErrorRendering: true, // 隐藏错误渲染到 DOM
});

const getSvgDimensions = (svgElement: SVGSVGElement) => {
  let svgWidth = 0;
  let svgHeight = 0;
  let graphicWidth = 0;
  let graphicHeight = 0;

  const widthAttr = svgElement.getAttribute('width');
  const heightAttr = svgElement.getAttribute('height');

  if (widthAttr && heightAttr) {
    const parsedWidth = parseFloat(widthAttr);
    const parsedHeight = parseFloat(heightAttr);
    if (Number.isFinite(parsedWidth) && parsedWidth > 0 && Number.isFinite(parsedHeight) && parsedHeight > 0) {
      svgWidth = parsedWidth;
      svgHeight = parsedHeight;
    }
  }

  if ((!svgWidth || !svgHeight) && svgElement.getAttribute('viewBox')) {
    const viewBox = svgElement.getAttribute('viewBox');
    const parts = viewBox!.split(/\s+/).map(Number);
    if (parts.length === 4) {
      const viewBoxWidth = parts[2];
      const viewBoxHeight = parts[3];
      if (Number.isFinite(viewBoxWidth) && viewBoxWidth > 0 && Number.isFinite(viewBoxHeight) && viewBoxHeight > 0) {
        svgWidth = viewBoxWidth;
        svgHeight = viewBoxHeight;
      }
    }
  }

  // getBBox 更接近实际图形边界，可规避 gantt 等图在某些情况下出现的超大虚拟画布尺寸
  try {
    const bbox = svgElement.getBBox();
    if (bbox.width > 0 && bbox.height > 0) {
      graphicWidth = bbox.width;
      graphicHeight = bbox.height;
    }
  } catch {
    // 某些浏览器/渲染时机下 getBBox 可能抛错，忽略即可
  }

  // 如果声明尺寸远大于真实图形尺寸，优先使用真实图形尺寸，避免自动缩放到极小
  if (svgWidth > 0 && svgHeight > 0 && graphicWidth > 0 && graphicHeight > 0) {
    const widthInflationRatio = svgWidth / graphicWidth;
    const heightInflationRatio = svgHeight / graphicHeight;
    if (widthInflationRatio > 2.5 || heightInflationRatio > 2.5) {
      svgWidth = graphicWidth;
      svgHeight = graphicHeight;
    }
  }

  if ((!svgWidth || !svgHeight) && graphicWidth > 0 && graphicHeight > 0) {
    svgWidth = graphicWidth;
    svgHeight = graphicHeight;
  }

  if (!svgWidth || !svgHeight) {
    const bbox = svgElement.getBoundingClientRect();
    if (bbox.width > 0 && bbox.height > 0) {
      svgWidth = bbox.width;
      svgHeight = bbox.height;
    }
  }

  return { svgWidth, svgHeight };
};

const TEXT_SELECTOR =
  'text, tspan, .label, .nodeLabel, .edgeLabel, .labelText, foreignObject div, foreignObject span, foreignObject p';

// html-to-image loses inherited text colors, so they are written inline before rasterizing
const inlineTextColors = (svgElement: SVGSVGElement) => {
  svgElement.querySelectorAll<SVGElement | HTMLElement>(TEXT_SELECTOR).forEach((el) => {
    const { fill, color } = window.getComputedStyle(el);
    const textColor = fill !== 'none' ? fill : color;
    if (el.tagName === 'text' || el.tagName === 'tspan') {
      if (textColor && textColor !== 'none') el.setAttribute('fill', textColor);
    } else if (['DIV', 'SPAN', 'P'].includes(el.tagName) && color && color !== 'none') {
      el.style.setProperty('color', color, 'important');
      el.style.setProperty('-webkit-text-fill-color', color, 'important');
    }
  });
  svgElement.querySelectorAll('foreignObject').forEach((fo) => {
    const { color } = window.getComputedStyle(fo);
    if (color && color !== 'none') fo.style.setProperty('color', color, 'important');
  });
};

const isExportableNode = (node: HTMLElement): boolean => {
  if (node.tagName !== 'LINK' || node.getAttribute('rel') !== 'stylesheet') return true;
  return !node.getAttribute('href')?.startsWith('http');
};

// Browsers return a blank image past this canvas side
const MAX_CANVAS_SIDE = 16384;

const NODE_SHAPES = ':is(rect, circle, ellipse, polygon, path:not(.marker):not(.divider))';

const Preview = forwardRef<PreviewHandle, PreviewProps>(({ code, themeConfig, customBackground, customFont, exportScale, onCodeChange, selectedTool, onSelectTool, annotations, onAnnotationsChange: setAnnotations, nodeColors, onNodeColorsChange: setNodeColors, isFullscreen, onToggleFullscreen, onSyntaxErrorChange, onJumpToLine }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const onSyntaxErrorChangeRef = useRef(onSyntaxErrorChange);
  useEffect(() => {
    onSyntaxErrorChangeRef.current = onSyntaxErrorChange;
  }, [onSyntaxErrorChange]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false); // 导出Loading状态
  const [copying, setCopying] = useState(false); // 复制Loading状态
  const [copySuccess, setCopySuccess] = useState(false); // 复制成功状态
  const [renderKey, setRenderKey] = useState(0); // 用于强制刷新渲染
  const { t } = useLanguage();
  
  // 颜色选择器状态
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [colorPickerPos, setColorPickerPos] = useState({ x: 0, y: 0 });
  const [selectedNodeId, setSelectedNodeId] = useState<string>('');
  
  // 标注功能状态
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<Point | null>(null);
  const [currentMousePos, setCurrentMousePos] = useState<Point | null>(null);
  const [requestedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const selectedAnnotationId = annotations.some((a) => a.id === requestedAnnotationId)
    ? requestedAnnotationId
    : null;
  const [showAnnotationColorPicker, setShowAnnotationColorPicker] = useState(false);
  const [annotationColorPickerPos, setAnnotationColorPickerPos] = useState({ x: 0, y: 0 });
  const svgOverlayRef = useRef<SVGSVGElement>(null);

  // Determine actual background and font to use
  const actualBg = customBackground?.id === 'default' ? themeConfig.bgClass : (customBackground?.bgClass || themeConfig.bgClass);
  const actualBgStyle = customBackground?.id === 'default' ? themeConfig.bgStyle : (customBackground?.bgStyle || themeConfig.bgStyle);
  const actualFont = customFont?.id === 'default' ? '' : (customFont?.fontFamily || '');
  
  // 缩放和平移状态
  const [scale, setScale] = useState(1); // 默认100%
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const dragStartPos = useRef({ x: 0, y: 0 });
  const activePointers = useRef(new Map<number, Point>());
  const pinchStart = useRef<PinchStart | null>(null);

  // 缩放控制函数
  const handleZoomIn = () => {
    const newScale = clampScale(scale + 0.2);
    trackEvent(AnalyticsEvents.ZOOM_IN, {
      scale: newScale
    });
    setScale(newScale);
  };

  const handleZoomOut = () => {
    const newScale = clampScale(scale - 0.2);
    trackEvent(AnalyticsEvents.ZOOM_OUT, {
      scale: newScale
    });
    setScale(newScale);
  };

  const fitToView = useCallback(() => {
    const container = containerRef.current;
    const svgElement = contentRef.current?.querySelector('svg');
    let nextScale = 1;
    if (container && svgElement) {
      const { svgWidth, svgHeight } = getSvgDimensions(svgElement);
      const { clientWidth, clientHeight } = container;
      if (clientWidth === 0 || clientHeight === 0) return;
      if (svgWidth > 0 && svgHeight > 0) {
        // 目标：让图表占据容器的 75% 空间
        const fit = Math.min((clientWidth * 0.75) / svgWidth, (clientHeight * 0.75) / svgHeight);
        nextScale = clampScale(Math.min(3, fit));
      }
    }
    setScale(nextScale);
    setPosition({ x: 0, y: 0 });
  }, []);

  const handleResetZoom = () => {
    trackEvent(AnalyticsEvents.ZOOM_RESET, {
      previous_scale: scale
    });
    fitToView();
  };

  // A canvas hidden behind the mobile "Code" tab has no size, so it is fitted once shown
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let previousWidth = container.clientWidth;
    const observer = new ResizeObserver(() => {
      if (previousWidth === 0 && container.clientWidth > 0) fitToView();
      previousWidth = container.clientWidth;
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [fitToView]);

  // 滚轮缩放 - 使用 useEffect 添加原生事件监听器
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      // 降低敏感度：从 0.1 改为 0.03，使缩放更平滑
      const delta = e.deltaY > 0 ? -0.02 : 0.02;
      setScale(prev => clampScale(prev + delta));
    };

    // 添加事件监听器，设置 passive: false 以允许 preventDefault
    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // 将屏幕坐标转换为 SVG 坐标
  const screenToSVGCoords = (clientX: number, clientY: number): Point | null => {
    if (!containerRef.current) return null;

    const rect = containerRef.current.getBoundingClientRect();
    // 容器坐标
    const containerX = clientX - rect.left;
    const containerY = clientY - rect.top;

    // 转换为 SVG 坐标系（考虑平移和缩放）
    const svgX = (containerX - rect.width / 2 - position.x) / scale;
    const svgY = (containerY - rect.height / 2 - position.y) / scale;

    return { x: svgX, y: svgY };
  };

  // 标注工具 - 开始绘制
  const handleAnnotationPointerDown = (e: React.PointerEvent) => {
    if (!selectedTool || selectedTool === 'select') return;

    const coords = screenToSVGCoords(e.clientX, e.clientY);
    if (!coords) return;

    setIsDrawing(true);
    setDrawStart(coords);
    setCurrentMousePos(coords);

    // 对于文本工具，立即创建
    if (selectedTool === 'text') {
      const newAnnotation: Annotation = {
        id: `annotation-${Date.now()}`,
        type: 'text',
        position: coords,
        text: t.doubleClickToEdit,
        fontSize: 16,
        fontWeight: 'normal',
        fontFamily: 'Arial, sans-serif',
        color: themeConfig.annotationColors.text,
        strokeWidth: 2
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      // 创建标注后自动切换到选择模式
      onSelectTool('select');
      setIsDrawing(false);
      setDrawStart(null);
      setCurrentMousePos(null);
    }
  };

  // 标注工具 - 绘制中
  const handleAnnotationPointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || !drawStart) return;

    const coords = screenToSVGCoords(e.clientX, e.clientY);
    if (!coords) return;

    setCurrentMousePos(coords);
  };

  // 标注工具 - 完成绘制
  const handleAnnotationPointerUp = (e: React.PointerEvent) => {
    if (!isDrawing || !drawStart || !selectedTool || selectedTool === 'select') {
      setIsDrawing(false);
      setDrawStart(null);
      setCurrentMousePos(null);
      return;
    }

    const coords = screenToSVGCoords(e.clientX, e.clientY);
    if (!coords) {
      setIsDrawing(false);
      setDrawStart(null);
      setCurrentMousePos(null);
      return;
    }

    const { x, y } = coords;

    // 检查是否是有效的绘制（移动了至少10像素）
    const distance = Math.sqrt((x - drawStart.x) ** 2 + (y - drawStart.y) ** 2);
    if (distance < 10 && selectedTool !== 'text') {
      setIsDrawing(false);
      setDrawStart(null);
      return;
    }

    const newAnnotation: Annotation | null = (() => {
      const baseId = `annotation-${Date.now()}`;
      const primaryColor = themeConfig.annotationColors.primary;

      // 将颜色转换为 rgba 格式用于填充
      const hexToRgba = (hex: string, alpha: number) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      };

      switch (selectedTool) {
        case 'arrow':
          return {
            id: baseId,
            type: 'arrow' as const,
            start: drawStart,
            end: { x, y },
            color: primaryColor,
            strokeWidth: 3
          };

        case 'line':
          return {
            id: baseId,
            type: 'line' as const,
            start: drawStart,
            end: { x, y },
            color: primaryColor,
            strokeWidth: 3
          };

        case 'rect':
          return {
            id: baseId,
            type: 'rect' as const,
            position: {
              x: Math.min(drawStart.x, x),
              y: Math.min(drawStart.y, y) 
            },
            width: Math.abs(x - drawStart.x),
            height: Math.abs(y - drawStart.y),
            color: primaryColor,
            fill: hexToRgba(primaryColor, 0.1),
            opacity: 0.8,
            strokeWidth: 2
          };

        case 'circle':
          return {
            id: baseId,
            type: 'circle' as const,
            center: drawStart,
            radius: distance,
            color: primaryColor,
            fill: hexToRgba(primaryColor, 0.1),
            opacity: 0.8,
            strokeWidth: 2
          };

        default:
          return null;
      }
    })();

    if (newAnnotation) {
      // 追踪标注创建
      trackEvent(AnalyticsEvents.ANNOTATION_CREATE, {
        annotation_type: newAnnotation.type,
        total_annotations: annotations.length + 1
      });
      
      setAnnotations(prev => [...prev, newAnnotation]);
      // 创建标注后自动切换到选择模式
      onSelectTool('select');
    }

    setIsDrawing(false);
    setDrawStart(null);
    setCurrentMousePos(null);
  };

  // 切换工具时重置绘制状态
  useEffect(() => {
    if (selectedTool === 'select' || selectedTool === null) {
      setIsDrawing(false);
      setDrawStart(null);
      setCurrentMousePos(null);
    }
  }, [selectedTool]);

  // 更新标注
  const handleUpdateAnnotation = (id: string, updates: Partial<Annotation>) => {
    const annotation = annotations.find(a => a.id === id);
    if (annotation) {
      // 追踪标注更新
      trackEvent(AnalyticsEvents.ANNOTATION_UPDATE, {
        annotation_type: annotation.type,
        update_fields: Object.keys(updates).join(',')
      });
    }
    
    setAnnotations(prev => prev.map(a => a.id === id ? { ...a, ...updates } as Annotation : a));
  };

  // 删除标注
  const handleDeleteAnnotation = (id: string) => {
    const annotation = annotations.find(a => a.id === id);
    if (annotation) {
      // 追踪标注删除
      trackEvent(AnalyticsEvents.ANNOTATION_DELETE, {
        annotation_type: annotation.type,
        total_annotations: annotations.length - 1
      });
    }
    
    setAnnotations(prev => prev.filter(a => a.id !== id));
  };

  // 复制标注
  const handleCopyAnnotation = (annotation: Annotation) => {
    // 根据类型偏移位置，避免完全重叠
    const offset = 20;
    let newAnnotation: Annotation;
    
    if (annotation.type === 'arrow') {
      newAnnotation = {
        ...annotation,
        id: `annotation-${Date.now()}`,
        start: {
          x: annotation.start.x + offset,
          y: annotation.start.y + offset
        },
        end: {
          x: annotation.end.x + offset,
          y: annotation.end.y + offset
        }
      };
    } else if (annotation.type === 'line') {
      newAnnotation = {
        ...annotation,
        id: `annotation-${Date.now()}`,
        start: {
          x: annotation.start.x + offset,
          y: annotation.start.y + offset
        },
        end: {
          x: annotation.end.x + offset,
          y: annotation.end.y + offset
        }
      };
    } else if (annotation.type === 'text') {
      newAnnotation = {
        ...annotation,
        id: `annotation-${Date.now()}`,
        position: {
          x: annotation.position.x + offset,
          y: annotation.position.y + offset
        }
      };
    } else if (annotation.type === 'rect') {
      newAnnotation = {
        ...annotation,
        id: `annotation-${Date.now()}`,
        position: {
          x: annotation.position.x + offset,
          y: annotation.position.y + offset
        }
      };
    } else if (annotation.type === 'circle') {
      newAnnotation = {
        ...annotation,
        id: `annotation-${Date.now()}`,
        center: {
          x: annotation.center.x + offset,
          y: annotation.center.y + offset
        }
      };
    } else {
      return; // 未知类型，不复制
    }
    
    // 追踪标注复制
    trackEvent(AnalyticsEvents.ANNOTATION_CREATE, {
      annotation_type: newAnnotation.type,
      total_annotations: annotations.length + 1,
      is_copy: true
    });
    
    setAnnotations(prev => [...prev, newAnnotation]);
    // 自动选中新复制的标注
    setSelectedAnnotationId(newAnnotation.id);
  };

  // 显示标注颜色选择器
  const handleShowAnnotationColorPicker = (position: { x: number; y: number }) => {
    setAnnotationColorPickerPos(position);
    setShowAnnotationColorPicker(true);
  };

  // 应用标注颜色
  const handleApplyAnnotationColor = (color: string) => {
    if (selectedAnnotationId) {
      handleUpdateAnnotation(selectedAnnotationId, { color });
      setShowAnnotationColorPicker(false);
    }
  };

  const startPan = (point: Point) => {
    setIsDragging(true);
    setDragStart(point);
    dragStartPos.current = { ...position };
  };

  const pinchPoints = (): [Point, Point] | null => {
    const [a, b] = activePointers.current.values();
    return a && b ? [a, b] : null;
  };

  const openNodeColorPicker = (target: Element, x: number, y: number): boolean => {
    // Mermaid v13 identifies nodes with data-id; edges carry an "e:" data-ast
    const node = target.closest('[data-id]');
    const nodeId = node?.getAttribute('data-id');
    if (!node || !nodeId || node.getAttribute('data-ast')?.startsWith('e:')) return false;
    setSelectedNodeId(nodeId);
    setColorPickerPos({ x, y });
    setShowColorPicker(true);
    return true;
  };

  const longPress = useLongPress(({ target, x, y }) => {
    if (!openNodeColorPicker(target, x, y)) return;
    setSelectedAnnotationId(null);
    activePointers.current.clear();
    setIsDragging(false);
  });

  // One pointer pans, two pinch-zoom
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    if (selectedTool && selectedTool !== 'select') return; // 绘制工具激活时不拖动画布
    longPress.press(e);
    // A primary pointer starts a new gesture: drop any pointer whose "up" never reached us
    if (e.isPrimary) activePointers.current.clear();
    const point = { x: e.clientX, y: e.clientY };
    activePointers.current.set(e.pointerId, point);
    const points = pinchPoints();
    if (points) pinchStart.current = { points, scale, position };
    else startPan(point);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    longPress.move(e);
    if (!isDragging || !activePointers.current.has(e.pointerId)) return;
    // Captured on move, not on press, so plain clicks still reach the diagram
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const points = pinchPoints();
    if (points && pinchStart.current && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const next = applyPinch(pinchStart.current, points, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
      setScale(next.scale);
      setPosition(next.position);
      return;
    }
    setPosition({
      x: dragStartPos.current.x + e.clientX - dragStart.x,
      y: dragStartPos.current.y + e.clientY - dragStart.y,
    });
  };

  const handlePointerEnd = (e: React.PointerEvent) => {
    longPress.cancel();
    activePointers.current.delete(e.pointerId);
    pinchStart.current = null;
    const [remaining] = activePointers.current.values();
    if (remaining) startPan(remaining);
    else setIsDragging(false);
  };

  // 处理右键点击
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // 取消标注选择（如果有）
    if (selectedAnnotationId) {
      setSelectedAnnotationId(null);
    }

    openNodeColorPicker(e.target as Element, e.clientX, e.clientY);
  };

  // 生成边框颜色（比填充色深一些）
  const darkenColor = (hexColor: string): string => {
    // 移除 # 号
    const hex = hexColor.replace('#', '');
    
    // 转换为 RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // 降低亮度（乘以0.6使其变深）
    const newR = Math.floor(r * 0.6);
    const newG = Math.floor(g * 0.6);
    const newB = Math.floor(b * 0.6);
    
    // 转换回 hex
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  };

  // 判断节点ID是否需要用引号包裹
  const needsQuotes = (id: string): boolean => {
    // 如果包含非ASCII字符、空格、特殊符号等，需要用引号
    return /[^a-zA-Z0-9_]/.test(id);
  };

  // 检测图表类型
  const detectDiagramType = (code: string): string => {
    const firstLine = code.trim().split('\n')[0].toLowerCase();
    if (firstLine.includes('statediagram')) return 'state';
    if (firstLine.includes('sequencediagram')) return 'sequence';
    if (firstLine.includes('gantt')) return 'gantt';
    if (firstLine.includes('classdiagram')) return 'class';
    if (firstLine.includes('erdiagram')) return 'er';
    if (firstLine.includes('journey')) return 'journey';
    if (firstLine.includes('pie')) return 'pie';
    if (firstLine.includes('graph') || firstLine.includes('flowchart')) return 'flowchart';
    return 'flowchart'; // default
  };

  // 应用颜色到节点 - 使用 CSS hack 方式
  const handleApplyColor = (color: string) => {
    if (!selectedNodeId) return;
    
    // 检测图表类型
    const diagramType = detectDiagramType(code);
    
    // 为填充色生成更深的边框色
    const strokeColor = darkenColor(color);
    
    // 对于不支持原生样式的图表类型，使用 CSS hack
    const useCssHack = ['state', 'sequence', 'gantt', 'class', 'er', 'journey', 'pie'].includes(diagramType);
    
    if (useCssHack) {
      // 使用 CSS hack 方式 - 保存颜色映射，不修改代码
      setNodeColors(prev => ({
        ...prev,
        [selectedNodeId]: { fill: color, stroke: strokeColor }
      }));
    } else {
      // 流程图使用原生 style 命令修改代码
      if (!onCodeChange) return;
      
      const lines = code.split('\n');
      const shouldQuote = needsQuotes(selectedNodeId);
      const quotedNodeId = shouldQuote ? `"${selectedNodeId}"` : selectedNodeId;
      const escapedNodeId = selectedNodeId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
      const styleRegex = new RegExp(`^\\s*style\\s+(?:"${escapedNodeId}"|${escapedNodeId})\\s+`, 'i');
      let styleLineIndex = -1;
      
      for (let i = 0; i < lines.length; i++) {
        if (styleRegex.test(lines[i])) {
          styleLineIndex = i;
          break;
        }
      }
      
      const styleDefinition = `    style ${quotedNodeId} fill:${color},stroke:${strokeColor},stroke-width:2px`;
      
      if (styleLineIndex >= 0) {
        lines[styleLineIndex] = styleDefinition;
      } else {
        let lastNonEmptyIndex = lines.length - 1;
        while (lastNonEmptyIndex >= 0 && lines[lastNonEmptyIndex].trim() === '') {
          lastNonEmptyIndex--;
        }
        lines.splice(lastNonEmptyIndex + 1, 0, styleDefinition);
      }
      
      const newCode = lines.join('\n');
      onCodeChange(newCode);
    }
  };

  const rasterize = async (transparent: boolean, format: 'png' | 'jpeg') => {
    const node = contentRef.current;
    const container = containerRef.current;
    if (!node || !container) throw new Error('Preview is not mounted');

    // 临时重置 transform，使导出不受当前缩放和平移影响
    const { transform, transition } = node.style;
    node.style.transform = 'translate(0px, 0px) scale(1)';
    node.style.transition = 'none';
    let removeAnnotations = () => {};
    try {
      // 等待三帧确保样式已经完全应用
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);

      let width = node.offsetWidth;
      let height = node.offsetHeight;
      const svgElement = node.querySelector('svg');
      if (svgElement) {
        removeAnnotations = embedAnnotations(svgElement, svgOverlayRef.current);
        inlineTextColors(svgElement);
        const svgWidth = svgElement.getAttribute('width');
        const svgHeight = svgElement.getAttribute('height');
        if (svgWidth && svgHeight) {
          width = Math.max(parseFloat(svgWidth) + 96, width); // 加上 padding
          height = Math.max(parseFloat(svgHeight) + 96, height);
        }
      }

      const style: Partial<CSSStyleDeclaration> = {
        transform: 'scale(1)',
        transformOrigin: 'center',
        width: `${width}px`,
        height: `${height}px`,
      };
      if (transparent) style.backgroundColor = 'transparent';
      else Object.assign(style, actualBgStyle);

      const dataUrl = await (format === 'png' ? toPng : toJpeg)(node, {
        quality: 0.98,
        backgroundColor: transparent
          ? undefined
          : (actualBgStyle?.backgroundColor ?? getComputedStyle(container).backgroundColor),
        pixelRatio: Math.min(exportScale, MAX_CANVAS_SIDE / Math.max(width, height)),
        width,
        height,
        style,
        cacheBust: true,
        skipAutoScale: true,
        fontEmbedCSS: await buildFontCss(node),
        filter: isExportableNode,
      });
      return { dataUrl, width, height };
    } finally {
      removeAnnotations();
      node.style.transform = transform;
      node.style.transition = transition;
    }
  };

  const showTemporaryError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 3000);
  };

  useImperativeHandle(ref, () => ({
    renderAscii: async () => {
      const { text } = await mermaid.render('ascii-export', code, { format: 'ascii' });
      return text;
    },
    refresh: () => {
      // 强制重新渲染预览
      setRenderKey(prev => prev + 1);
    },
    exportSvg: async () => {
      if (!contentRef.current || !svg) return;
      const svgEl = contentRef.current.querySelector('svg');
      if (!svgEl) return;
      const removeAnnotations = embedAnnotations(svgEl, svgOverlayRef.current);
      const cloned = svgEl.cloneNode(true) as SVGSVGElement;
      const fontCss = buildFontCss(svgEl);
      removeAnnotations();
      const fontStyle = document.createElementNS('http://www.w3.org/2000/svg', 'style');
      fontStyle.textContent = await fontCss;
      cloned.prepend(fontStyle);
      if (!cloned.getAttribute('xmlns')) {
        cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      }
      const serialized = new XMLSerializer().serializeToString(cloned);
      const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `modern-mermaid-${Date.now()}.svg`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    },
    copyImage: async (transparent: boolean) => {
      if (!contentRef.current || !svg) return;
      setCopying(true);
      setCopySuccess(false);
      try {
        const { dataUrl, width, height } = await rasterize(transparent, 'png');
        const blob = await (await fetch(dataUrl)).blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        trackEvent('copy_image_success', {
          transparent,
          width,
          height,
          has_annotations: annotations.length > 0
        });
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        console.error('Copy failed', err);
        const message = err instanceof Error ? err.message : String(err);
        trackEvent('copy_image_fail', { transparent, error: message });
        showTemporaryError(`${t.copyFailed}: ${message}`);
      } finally {
        setCopying(false);
      }
    },
    exportImage: async (transparent: boolean) => {
      if (!contentRef.current || !svg) return;
      const extension = transparent ? 'png' : 'jpg';
      setExporting(true);
      try {
        const { dataUrl, width, height } = await rasterize(transparent, transparent ? 'png' : 'jpeg');
        const link = document.createElement('a');
        link.download = `mermaid-diagram-${Date.now()}.${extension}`;
        link.href = dataUrl;
        link.click();
        trackEvent(AnalyticsEvents.EXPORT_SUCCESS, {
          format: extension,
          transparent,
          width,
          height,
          has_annotations: annotations.length > 0
        });
        // 短暂延迟后关闭Loading，让用户看到成功反馈
        setTimeout(() => setExporting(false), 500);
      } catch (err) {
        console.error('Export failed', err);
        const message = err instanceof Error ? err.message : String(err);
        trackEvent(AnalyticsEvents.EXPORT_FAIL, { format: extension, error: message });
        setExporting(false);
        showTemporaryError(`${t.exportFailed}: ${message}`);
      }
    }
  }));

  useEffect(() => {
    const renderDiagram = async () => {
      if (!code) {
          setSvg('');
          setError(null);
          setErrorLine(null);
          onSyntaxErrorChangeRef.current?.(null);
          return;
      }
      
      setLoading(true);
      try {
        setError(null);
        setErrorLine(null);
        onSyntaxErrorChangeRef.current?.(null);
        await mermaidIconsReady;
        // Unique ID for each render
        const id = `mermaid-${Date.now()}`;
        
        // Apply custom font if selected
        const configWithFont = actualFont ? {
          ...themeConfig.mermaidConfig,
          themeVariables: {
            ...themeConfig.mermaidConfig.themeVariables,
            fontFamily: actualFont,
          },
          themeCSS: `
            ${themeConfig.mermaidConfig.themeCSS || ''}
            /* Custom font override */
            * { 
              font-family: ${actualFont} !important; 
            }
            .node .label, .edgeLabel, .messageText, .noteText, .labelText, .loopText, 
            .actor text, .taskText, .sectionTitle, .titleText, text {
              font-family: ${actualFont} !important;
            }
          `
        } : themeConfig.mermaidConfig;

        mermaid.initialize({
            startOnLoad: false,
            suppressErrorRendering: true,
            ...configWithFont,
        });

        const { svg: renderedSvg } = await mermaid.render(id, code);
        
        // Post-process SVG
        let processedSvg = renderedSvg;

        // 移除 width/height 的百分比值，使用 viewBox 定义的固定尺寸
        // 这样缩放计算才能准确
        processedSvg = processedSvg.replace(
          /(<svg[^>]*)\s+width=["']100%["']/gi,
          '$1'
        ).replace(
          /(<svg[^>]*)\s+height=["']100%["']/gi,
          '$1'
        );

        // 如果 SVG 有 viewBox，从 viewBox 中提取尺寸并设置为 width/height
        const viewBoxMatch = processedSvg.match(/viewBox=["']([^"']+)["']/);
        if (viewBoxMatch) {
          const viewBoxParts = viewBoxMatch[1].split(/\s+/).map(Number);
          if (viewBoxParts.length === 4) {
            const [, , width, height] = viewBoxParts;
            // 在 svg 标签中添加明确的 width 和 height
            processedSvg = processedSvg.replace(
              /<svg/,
              `<svg width="${width}" height="${height}"`
            );
          }
        }

        // Post-process SVG to force dash array for specific themes
        if (themeConfig.mermaidConfig.themeVariables?.lineColor === '#ffffff' && 
            themeConfig.bgClass === 'bg-[#1a1a1a]') {
          // Dark Minimal theme - force dashed lines
          processedSvg = processedSvg.replace(
            /<path class="path"/g, 
            '<path class="path" stroke-dasharray="10,8"'
          );
        }
        
        // Add hand-drawn filter for handDrawn theme
        if (themeConfig.bgClass === 'bg-[#fffef9]') {
          // Inject SVG filter definition for realistic hand-drawn effect
          const filterDef = `<defs>
  <filter id="roughen" x="-25%" y="-25%" width="150%" height="150%" filterUnits="objectBoundingBox">
    <feTurbulence type="fractalNoise" baseFrequency="0.015 0.015" numOctaves="1" result="noise" seed="2"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" result="displaced"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.01 0.01" numOctaves="2" result="noise2" seed="5"/>
    <feDisplacementMap in="displaced" in2="noise2" scale="1" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="roughen-line" x="-30%" y="-30%" width="160%" height="160%" filterUnits="objectBoundingBox">
    <feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves="3" result="noise" seed="1"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="displaced"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.02 0.02" numOctaves="2" result="noise2" seed="3"/>
    <feDisplacementMap in="displaced" in2="noise2" scale="0.8" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</defs>`;
          // Find existing defs or insert new one
          if (processedSvg.includes('<defs>')) {
            processedSvg = processedSvg.replace(/<defs>/, filterDef);
          } else {
            processedSvg = processedSvg.replace(/<svg[^>]*>/, match => match + filterDef);
          }
        }
        
        // Apply custom font via style injection
        let customStyles = getThemePalette(themeConfig).isDark
          ? "\n  [fill='currentColor'][color] { color: #f4f4f5; }"
          : '';
        
        // IMPORTANT: Inject complete theme CSS first to ensure proper styling in exports
        if (themeConfig.mermaidConfig.themeCSS) {
          customStyles += `\n${themeConfig.mermaidConfig.themeCSS}\n`;
        }
        
        if (/^\s*architecture-beta\b/.test(code)) {
          customStyles += getArchitectureGroupStyles(themeConfig.mermaidConfig.themeVariables);
        }

        if (actualFont) {
          customStyles += `
  text, .label, .messageText, .noteText, .labelText, .loopText, .taskText, 
  .sectionTitle, .titleText, .legendText, tspan {
    font-family: ${actualFont} !important;
  }`;
        }
        
        // Apply node colors via CSS hack
        if (Object.keys(nodeColors).length > 0) {
          for (const [nodeId, colors] of Object.entries(nodeColors)) {
            const node = `[data-id="${nodeId}"]`;
            customStyles += `
  ${node}${NODE_SHAPES}, ${node} ${NODE_SHAPES} {
    fill: ${colors.fill} !important;
    stroke: ${colors.stroke} !important;
    stroke-width: 2px !important;
  }`;
          }
        }

        if (customStyles) {
          const styleTag = `<style>${customStyles}</style>`;
          // Inject style after defs or at the beginning
          if (processedSvg.includes('</defs>')) {
            processedSvg = processedSvg.replace(/<\/defs>/, `</defs>${styleTag}`);
          } else if (processedSvg.includes('<defs>')) {
            processedSvg = processedSvg.replace(/<\/defs>/, `</defs>${styleTag}`);
          } else {
            processedSvg = processedSvg.replace(/<svg[^>]*>/, match => match + styleTag);
          }
        }
        
        setSvg(processedSvg);
      } catch (err) {
        console.error('Mermaid render error:', err);
        const rawMsg = err instanceof Error ? err.message : String(err);
        const lineMatch = rawMsg.match(/(?:error at line|parse error on line|line)\s+(\d+)/i);
        const parsedLine = lineMatch ? Number.parseInt(lineMatch[1], 10) : null;
        const summary =
          rawMsg
            .split('\n')
            .map((l) => l.trim())
            .find((l) => l.length > 0) || t.syntaxErrorTitle;
        setError(summary);
        setErrorLine(parsedLine);
        onSyntaxErrorChangeRef.current?.({ line: parsedLine, message: summary });
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      renderDiagram();
    }, 300); // 降低防抖延迟从 600ms 到 300ms，提升响应速度

    return () => clearTimeout(timeoutId);
  }, [code, themeConfig, actualFont, nodeColors, renderKey, t.syntaxErrorTitle]);

  // 自动调整缩放以适应容器
  useEffect(() => {
    if (!svg || !containerRef.current || !contentRef.current) return;

    // 延迟150ms等待DOM完全渲染
    const timer = setTimeout(fitToView, 150);
    return () => clearTimeout(timer);
  }, [svg, fitToView]);

  return (
    <div 
        className={`flex-1 min-h-0 overflow-hidden flex relative touch-none select-none [&_input]:select-text transition-colors duration-300 ${actualBg}`} 
        style={actualBgStyle}
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        {...longPress.capture}
    >
       {/* 错误提示 */}
       {error && (
        <div
          role="alert"
          className="absolute top-16 md:top-20 right-3 md:right-4 max-w-md bg-red-50/95 dark:bg-red-950/90 backdrop-blur-sm border border-red-500/20 text-red-700 dark:text-red-300 px-3.5 py-2.5 rounded-xl text-sm shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.45)] flex items-start gap-2.5 z-20 animate-scale-in"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600 dark:text-red-400" strokeWidth={1.5} />
          <div className="min-w-0 flex-1">
            <p className="leading-snug break-words text-xs sm:text-sm">{error}</p>
            {errorLine !== null && onJumpToLine && (
              <button
                type="button"
                onClick={() => onJumpToLine(errorLine)}
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-200 underline underline-offset-2 hover:text-red-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 rounded cursor-pointer"
              >
                <span>
                  {t.jumpToLine} {errorLine}
                </span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </div>
       )}

       {/* Empty canvas state */}
       {!code.trim() && !svg && !loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 p-6">
          <div className="text-center max-w-xs">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{t.editorSubtitle}</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">{t.selectExample}</p>
          </div>
        </div>
       )}
       
       {/* 加载中 */}
       {loading && !svg && (
           <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-zinc-200 dark:border-zinc-800 border-t-indigo-600 dark:border-t-indigo-400"></div>
           </div>
       )}
       
      {/* 导出Loading - 全局居中 */}
      {exporting && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 dark:bg-black/65 backdrop-blur-sm z-[9999]">
          <div className="bg-white dark:bg-[#21232c] border border-zinc-950/10 dark:border-white/[0.09] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)] p-6 flex flex-col items-center gap-3 min-w-[240px] animate-scale-in">
            <div className="animate-spin rounded-full h-9 w-9 border-2 border-zinc-200 dark:border-zinc-800 border-t-indigo-600 dark:border-t-indigo-400"></div>
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.export}...</div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">{t.exportDesc}</div>
          </div>
        </div>
      )}
      
     {/* 复制Loading - 全局居中 */}
     {copying && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 dark:bg-black/65 backdrop-blur-sm z-[9999]">
          <div className="bg-white dark:bg-[#21232c] border border-zinc-950/10 dark:border-white/[0.09] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)] p-6 flex flex-col items-center gap-3 min-w-[240px] animate-scale-in">
            <div className="animate-spin rounded-full h-9 w-9 border-2 border-zinc-200 dark:border-zinc-800 border-t-indigo-600 dark:border-t-indigo-400"></div>
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.copying}</div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">{t.copyingDesc}</div>
          </div>
        </div>
      )}

      {/* Copy confirmation toast */}
      {copySuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] pointer-events-none">
          <div className="bg-white dark:bg-[#21232c] border border-zinc-950/10 dark:border-white/[0.09] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] px-4 py-3 flex items-center gap-3 animate-slide-down">
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 flex-shrink-0" />
            <div>
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.copySuccess}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">{t.copySuccessDesc}</div>
            </div>
          </div>
        </div>
      )}

      {/* Zoom & view controls */}
      <div className="absolute top-3 left-3 md:top-4 md:left-4 flex flex-col bg-white dark:bg-[#1b1d24] border border-zinc-950/10 dark:border-white/[0.09] rounded-xl p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] gap-1 z-20">
        <button
          onClick={handleZoomIn}
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#272a35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          title={t.zoomIn}
          aria-label={t.zoomIn}
        >
          <ZoomIn className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <button
          onClick={handleZoomOut}
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#272a35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          title={t.zoomOut}
          aria-label={t.zoomOut}
        >
          <ZoomOut className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <div className="h-px bg-zinc-950/10 dark:bg-white/[0.08] mx-1" />
        <button
          onClick={handleResetZoom}
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#272a35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          title={t.resetView}
          aria-label={t.resetView}
        >
          <Target className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <button
          onClick={onToggleFullscreen}
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#272a35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          title={isFullscreen ? t.exitFullscreen || 'Exit fullscreen' : t.enterFullscreen || 'Fullscreen'}
          aria-label={isFullscreen ? t.exitFullscreen || 'Exit fullscreen' : t.enterFullscreen || 'Fullscreen'}
        >
          <Maximize2 className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Tabular zoom readout */}
      <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 h-8 px-3 inline-flex items-center bg-white dark:bg-[#1b1d24] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] font-mono tabular-nums text-xs text-zinc-600 dark:text-zinc-300 z-20">
        {Math.round(scale * 100)}%
      </div>

      {/* Canvas navigation hints */}
      <div className="hidden sm:inline-flex absolute bottom-4 right-4 h-8 px-3 items-center gap-2.5 bg-white dark:bg-[#1b1d24] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)] text-xs text-zinc-500 dark:text-zinc-400 z-20">
        <span className="inline-flex items-center gap-1.5">
          <Kbd>{t.scrollKey}</Kbd>
          <span>{t.zoomAction}</span>
        </span>
        <span className="h-3 w-px bg-zinc-950/10 dark:bg-white/[0.08]" />
        <span className="inline-flex items-center gap-1.5">
          <Kbd>{t.dragKey}</Kbd>
          <span>{t.moveAction}</span>
        </span>
        {selectedAnnotationId && (
          <>
            <span className="h-3 w-px bg-zinc-950/10 dark:bg-white/[0.08]" />
            <span className="inline-flex items-center gap-1">
              <Kbd>Del</Kbd>
              <span className="inline-flex items-center gap-0.5">
                <Kbd>⌘/Ctrl</Kbd>
                <Kbd>D</Kbd>
              </span>
            </span>
          </>
        )}
        {isFullscreen && (
          <>
            <span className="h-3 w-px bg-zinc-950/10 dark:bg-white/[0.08]" />
            <Kbd>Esc</Kbd>
          </>
        )}
      </div>
       
       {/* SVG 内容容器 */}
       <div 
        className="w-full h-full flex items-center justify-center overflow-hidden relative"
         style={{
           cursor: selectedTool && selectedTool !== 'select' ? 'crosshair' : (isDragging ? 'grabbing' : 'grab'),
         }}
       >
         <div 
           ref={contentRef}
           className="diagram-canvas p-12"
           onContextMenu={handleContextMenu}
          onClick={() => {
            // 点击 Mermaid 图表时取消标注选择
            if (selectedAnnotationId && selectedTool === 'select') {
              setSelectedAnnotationId(null);
            }
          }}
           style={{
             transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
             transformOrigin: 'center',
             transition: isDragging ? 'none' : 'transform 0.1s ease-out',
             fontFamily: actualFont || 'inherit',
           }}
           dangerouslySetInnerHTML={{ __html: svg }} 
         />

        {/* 取消选择的点击层 - 只捕获左键点击 */}
        {selectedTool === 'select' && selectedAnnotationId && (
          <div
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'auto', cursor: 'default' }}
            onClick={(e) => {
              // 只处理直接点击此层的事件
              if (e.target === e.currentTarget) {
                setSelectedAnnotationId(null);
              }
            }}
          />
        )}

        {/* 标注覆盖层 */}
        <svg
          ref={svgOverlayRef}
          className="absolute inset-0 w-full h-full"
          style={{
            cursor: selectedTool && selectedTool !== 'select' ? 'crosshair' : 'inherit',
            pointerEvents: 'none',
          }}
        >
          {/* 背景捕获层 - 在绘制模式下捕获绘制事件，在选择模式下捕获点击来取消选择 */}
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="transparent"
            style={{
              pointerEvents: selectedTool !== null && selectedTool !== 'select' ? 'auto' : 'none',
            }}
            onPointerDown={(e) => {
              if (selectedTool) {
                // 在绘制模式下，处理绘制
                handleAnnotationPointerDown(e);
              }
            }}
            onPointerMove={handleAnnotationPointerMove}
            onPointerUp={handleAnnotationPointerUp}
          />

          <g
            style={{ transform: 'translate(50%, 50%)' }}
          >
            <g transform={`translate(${position.x}, ${position.y}) scale(${scale})`}>
              {/* 渲染已有标注 */}
              <AnnotationLayer
                annotations={annotations}
                onUpdateAnnotation={handleUpdateAnnotation}
                onDeleteAnnotation={handleDeleteAnnotation}
                onCopyAnnotation={handleCopyAnnotation}
                selectedTool={selectedTool}
                scale={scale}
                position={position}
                selectedAnnotationId={selectedAnnotationId}
                onSelectAnnotation={setSelectedAnnotationId}
                onShowColorPicker={handleShowAnnotationColorPicker}
              />

              {/* 绘制中的实时预览 */}
              {isDrawing && drawStart && currentMousePos && (() => {
                const previewColor = themeConfig.annotationColors.secondary;
                const previewOpacity = 0.6;

                if (selectedTool === 'arrow') {
                  const angle = Math.atan2(currentMousePos.y - drawStart.y, currentMousePos.x - drawStart.x);
                  const arrowSize = 12;
                  return (
                    <g opacity={previewOpacity}>
                      <line
                        x1={drawStart.x}
                        y1={drawStart.y}
                        x2={currentMousePos.x}
                        y2={currentMousePos.y}
                        stroke={previewColor}
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeDasharray="5,5"
                      />
                      <polygon
                        points={`
                         ${currentMousePos.x},${currentMousePos.y}
                         ${currentMousePos.x - arrowSize * Math.cos(angle - Math.PI / 6)},${currentMousePos.y - arrowSize * Math.sin(angle - Math.PI / 6)}
                         ${currentMousePos.x - arrowSize * Math.cos(angle + Math.PI / 6)},${currentMousePos.y - arrowSize * Math.sin(angle + Math.PI / 6)}
                       `}
                        fill={previewColor}
                      />
                    </g>
                  );
                } else if (selectedTool === 'line') {
                  return (
                    <line
                      x1={drawStart.x}
                      y1={drawStart.y}
                      x2={currentMousePos.x}
                      y2={currentMousePos.y}
                      stroke={previewColor}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeDasharray="5,5"
                      opacity={previewOpacity}
                    />
                  );
                } else if (selectedTool === 'rect') {
                  const x = Math.min(drawStart.x, currentMousePos.x);
                  const y = Math.min(drawStart.y, currentMousePos.y);
                  const width = Math.abs(currentMousePos.x - drawStart.x);
                  const height = Math.abs(currentMousePos.y - drawStart.y);

                  // 转换颜色为 rgba
                  const hex = previewColor;
                  const r = parseInt(hex.slice(1, 3), 16);
                  const g = parseInt(hex.slice(3, 5), 16);
                  const b = parseInt(hex.slice(5, 7), 16);
                  const fillColor = `rgba(${r}, ${g}, ${b}, 0.1)`;

                  return (
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      fill={fillColor}
                      stroke={previewColor}
                      strokeWidth={2}
                      strokeDasharray="5,5"
                      rx={4}
                      opacity={previewOpacity}
                    />
                  );
                } else if (selectedTool === 'circle') {
                  const radius = Math.sqrt((currentMousePos.x - drawStart.x) ** 2 + (currentMousePos.y - drawStart.y) ** 2);

                  // 转换颜色为 rgba
                  const hex = previewColor;
                  const r = parseInt(hex.slice(1, 3), 16);
                  const g = parseInt(hex.slice(3, 5), 16);
                  const b = parseInt(hex.slice(5, 7), 16);
                  const fillColor = `rgba(${r}, ${g}, ${b}, 0.1)`;

                  return (
                    <circle
                      cx={drawStart.x}
                      cy={drawStart.y}
                      r={radius}
                      fill={fillColor}
                      stroke={previewColor}
                      strokeWidth={2}
                      strokeDasharray="5,5"
                      opacity={previewOpacity}
                    />
                  );
                }
                return null;
              })()}
            </g>
          </g>
        </svg>
       </div>
       
      {/* 节点颜色选择器 */}
       {showColorPicker && (
         <ColorPicker
           position={colorPickerPos}
           nodeId={selectedNodeId}
           onClose={() => setShowColorPicker(false)}
           onSelectColor={handleApplyColor}
         />
       )}

      {/* 标注颜色选择器 */}
      {showAnnotationColorPicker && selectedAnnotationId && (
        <AnnotationColorPicker
          position={annotationColorPickerPos}
          currentColor={annotations.find(a => a.id === selectedAnnotationId)?.color || themeConfig.annotationColors.primary}
          onSelectColor={handleApplyAnnotationColor}
          onClose={() => setShowAnnotationColorPicker(false)}
        />
      )}
    </div>
  );
});

Preview.displayName = 'Preview';

export default Preview;
