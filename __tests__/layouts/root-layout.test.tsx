import { render, waitFor } from '@testing-library/react-native';
import { useFonts } from '@expo-google-fonts/zcool-kuaile/useFonts';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import RootLayout from '@/app/_layout';
import { loadCategories } from '@/lib/load-categories';

jest.mock('@/lib/db', () => ({
  db: { name: 'fake-db' },
  warmUpDatabase: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/lib/load-categories', () => ({
  loadCategories: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  (useMigrations as jest.Mock).mockReturnValue({
    success: true,
    error: null,
  });
  (useFonts as jest.Mock).mockReturnValue([true, null]);
  (loadCategories as jest.Mock).mockResolvedValue(undefined);
});

describe('RootLayout', () => {
  it('迁移与字体就绪后渲染导航并加载分类', async () => {
    const { getByTestId } = render(<RootLayout />);

    expect(getByTestId('stack')).toBeTruthy();
    await waitFor(() => expect(loadCategories).toHaveBeenCalled());
  });

  it('迁移失败时停留在启动页', () => {
    (useMigrations as jest.Mock).mockReturnValue({
      success: false,
      error: new Error('迁移失败'),
    });

    const { queryByTestId } = render(<RootLayout />);

    expect(queryByTestId('stack')).toBeNull();
    expect(loadCategories).not.toHaveBeenCalled();
  });

  it('字体加载失败时停留在启动页', () => {
    (useFonts as jest.Mock).mockReturnValue([false, new Error('字体失败')]);

    const { queryByTestId } = render(<RootLayout />);

    expect(queryByTestId('stack')).toBeNull();
  });

  it('字体尚未加载完成时停留在启动页', () => {
    (useFonts as jest.Mock).mockReturnValue([false, null]);

    const { queryByTestId } = render(<RootLayout />);

    expect(queryByTestId('stack')).toBeNull();
  });
});
