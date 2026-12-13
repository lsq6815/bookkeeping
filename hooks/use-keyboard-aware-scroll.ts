import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  UIManager,
  type FocusEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native';

const SCROLL_MARGIN = 16;
const DEFAULT_BOTTOM_PADDING = 40;

type MeasureCallback = (
  x: number,
  y: number,
  width: number,
  height: number,
  pageX: number,
  pageY: number
) => void;

interface Measurable {
  measure: (callback: MeasureCallback) => void;
}

function isMeasurable(value: unknown): value is Measurable {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Measurable).measure === 'function'
  );
}

function measureNode(node: unknown, callback: MeasureCallback) {
  if (typeof node === 'number') {
    UIManager.measure(node, callback);
    return;
  }

  if (isMeasurable(node)) {
    node.measure(callback);
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * 键盘弹起时只把被遮挡的输入框滚动到可见区域，输入框本来就可见时不移动页面；
 * 需要向下滚动时，如果滚到内容底部仍能完整看到输入框，会顺带露出底部主按钮。
 *
 * 用法：把 scrollRef、handleScroll、handleContentSizeChange、contentContainerStyle
 * 绑定到 ScrollView，把 handleInputFocus 绑定到每个 Input 的 onFocus。
 */
export function useKeyboardAwareScroll(
  bottomPadding = DEFAULT_BOTTOM_PADDING
) {
  const scrollRef = useRef<ScrollView>(null);
  const focusedTargetRef = useRef<unknown>(null);
  const scrollOffsetRef = useRef(0);
  const contentHeightRef = useRef(0);
  const keyboardTopRef = useRef(Number.POSITIVE_INFINITY);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollFocusedInputIntoView = useCallback(() => {
    const target = focusedTargetRef.current;
    const scrollView = scrollRef.current;
    const keyboardTop = keyboardTopRef.current;

    if (
      target == null ||
      scrollView == null ||
      !Number.isFinite(keyboardTop)
    ) {
      return;
    }

    const nativeScrollView = scrollView.getNativeScrollRef();
    if (nativeScrollView == null) {
      return;
    }

    nativeScrollView.measure(
      (_x, _y, _width, viewportHeight, _viewportPageX, viewportPageY) => {
        measureNode(
          target,
          (
            _inputX,
            _inputY,
            _inputWidth,
            inputHeight,
            _inputPageX,
            inputPageY
          ) => {
            const offset = scrollOffsetRef.current;
            const visibleTop = viewportPageY + SCROLL_MARGIN;
            const visibleBottom =
              Math.min(viewportPageY + viewportHeight, keyboardTop) -
              SCROLL_MARGIN;
            const inputBottom = inputPageY + inputHeight;

            if (inputPageY >= visibleTop && inputBottom <= visibleBottom) {
              return;
            }

            const maxOffset = Math.max(
              0,
              contentHeightRef.current - viewportHeight
            );
            const minimalOffset = clamp(
              offset +
                (inputBottom > visibleBottom
                  ? inputBottom - visibleBottom
                  : inputPageY - visibleTop),
              0,
              maxOffset
            );

            let nextOffset = minimalOffset;
            if (inputBottom > visibleBottom) {
              const shiftedTop = inputPageY - (maxOffset - offset);
              const shiftedBottom = inputBottom - (maxOffset - offset);

              if (
                maxOffset > minimalOffset &&
                shiftedTop >= visibleTop &&
                shiftedBottom <= visibleBottom
              ) {
                nextOffset = maxOffset;
              }
            }

            if (nextOffset !== offset) {
              scrollView.scrollTo({ y: nextOffset, animated: true });
            }
          }
        );
      }
    );
  }, []);

  const handleInputFocus = useCallback(
    (event: FocusEvent) => {
      focusedTargetRef.current = event.target;

      if (Number.isFinite(keyboardTopRef.current)) {
        scrollFocusedInputIntoView();
      }
    },
    [scrollFocusedInputIntoView]
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
    },
    []
  );

  const handleContentSizeChange = useCallback(
    (_width: number, height: number) => {
      contentHeightRef.current = height;
      scrollFocusedInputIntoView();
    },
    [scrollFocusedInputIntoView]
  );

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (event) => {
      keyboardTopRef.current = event.endCoordinates.screenY;
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTopRef.current = Number.POSITIVE_INFINITY;
      setKeyboardHeight(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return {
    scrollRef,
    contentContainerStyle: {
      paddingBottom: bottomPadding + keyboardHeight,
    },
    handleInputFocus,
    handleScroll,
    handleContentSizeChange,
  };
}
