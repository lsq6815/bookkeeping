import { act, renderHook } from '@testing-library/react-native';
import { Keyboard, UIManager, type FocusEvent, type ScrollView } from 'react-native';
import { useKeyboardAwareScroll } from '@/hooks';

type MeasureCallback = (
  x: number,
  y: number,
  width: number,
  height: number,
  pageX: number,
  pageY: number
) => void;

interface Geometry {
  pageY: number;
  height: number;
}

const addListenerMock = Keyboard.addListener as jest.Mock;

let listeners: Record<string, (event: unknown) => void>;

function measurable({ pageY, height }: Geometry) {
  return {
    measure: jest.fn((callback: MeasureCallback) => {
      callback(0, 0, 0, height, 0, pageY);
    }),
  };
}

function setup(viewport: Geometry = { pageY: 80, height: 600 }) {
  const hook = renderHook(() => useKeyboardAwareScroll());
  const scrollTo = jest.fn();
  const viewportRef = measurable(viewport);

  hook.result.current.scrollRef.current = {
    getNativeScrollRef: () => viewportRef,
    scrollTo,
  } as unknown as ScrollView;

  return { hook, scrollTo };
}

type Hook = ReturnType<typeof setup>['hook'];

function changeContentSize(hook: Hook, height: number) {
  act(() => hook.result.current.handleContentSizeChange(390, height));
}

function showKeyboard(hook: Hook, screenY = 400, height = 300) {
  act(() => {
    listeners.keyboardDidShow?.({
      endCoordinates: { screenY, height },
    });
  });
}

function focus(hook: Hook, pageY: number, height = 48) {
  act(() => {
    hook.result.current.handleInputFocus({
      target: measurable({ pageY, height }),
    } as unknown as FocusEvent);
  });
}

function scrollToOffset(hook: Hook, y: number) {
  act(() => {
    hook.result.current.handleScroll({
      nativeEvent: { contentOffset: { y } },
    } as Parameters<Hook['result']['current']['handleScroll']>[0]);
  });
}

beforeEach(() => {
  listeners = {};
  addListenerMock.mockImplementation(
    (eventName: string, listener: (event: unknown) => void) => {
      listeners[eventName] = listener;
      return { remove: jest.fn() };
    }
  );
});

describe('useKeyboardAwareScroll', () => {
  it('键盘弹起时增加底部留白，隐藏后恢复', () => {
    const { hook } = setup();

    expect(hook.result.current.contentContainerStyle.paddingBottom).toBe(40);

    showKeyboard(hook);

    expect(hook.result.current.contentContainerStyle.paddingBottom).toBe(340);

    act(() => listeners.keyboardDidHide?.({}));

    expect(hook.result.current.contentContainerStyle.paddingBottom).toBe(40);
  });

  it('键盘未弹起时不滚动', () => {
    const { hook, scrollTo } = setup();

    changeContentSize(hook, 900);
    focus(hook, 450);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('输入框本来就可见时不移动页面', () => {
    const { hook, scrollTo } = setup({ pageY: 80, height: 600 });

    focus(hook, 200);
    showKeyboard(hook);
    changeContentSize(hook, 900);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('输入框被遮挡且滚到底部仍可见时，一并露出底部按钮', () => {
    const { hook, scrollTo } = setup({ pageY: 0, height: 500 });

    focus(hook, 450);
    showKeyboard(hook, 400);
    changeContentSize(hook, 900);

    expect(scrollTo).toHaveBeenCalledWith({ y: 400, animated: true });
  });

  it('滚到底部会遮住输入框时，只滚动到输入框可见', () => {
    const { hook, scrollTo } = setup({ pageY: 0, height: 500 });

    focus(hook, 450);
    showKeyboard(hook, 300);
    changeContentSize(hook, 1200);

    expect(scrollTo).toHaveBeenCalledWith({ y: 214, animated: true });
  });

  it('输入框被滚到视口上方时向上滚动', () => {
    const { hook, scrollTo } = setup();

    changeContentSize(hook, 1400);
    showKeyboard(hook);
    scrollToOffset(hook, 400);
    focus(hook, 90);

    expect(scrollTo).toHaveBeenCalledWith({ y: 394, animated: true });
  });

  it('兼容旧架构的数字 target', () => {
    const { hook, scrollTo } = setup({ pageY: 0, height: 500 });
    const measureSpy = jest
      .spyOn(UIManager, 'measure')
      .mockImplementation(((_node: number, callback: MeasureCallback) =>
        callback(0, 0, 0, 48, 0, 450)) as typeof UIManager.measure);

    focus(hook, 450);
    showKeyboard(hook, 400);
    act(() => {
      hook.result.current.handleInputFocus({
        target: 7,
      } as unknown as FocusEvent);
    });
    changeContentSize(hook, 900);

    expect(measureSpy).toHaveBeenCalledWith(7, expect.any(Function));
    expect(scrollTo).toHaveBeenCalledWith({ y: 400, animated: true });

    measureSpy.mockRestore();
  });

  it('拿不到 ScrollView 或输入框尺寸时不抛错', () => {
    const { hook } = setup();

    showKeyboard(hook);
    act(() => {
      hook.result.current.handleInputFocus({} as FocusEvent);
    });
    changeContentSize(hook, 900);

    hook.result.current.scrollRef.current = null;
    focus(hook, 450);

    expect(true).toBe(true);
  });
});
