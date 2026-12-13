import { render } from '@testing-library/react-native';
import TabLayout from '@/app/(tabs)/_layout';

describe('TabLayout', () => {
  it('渲染账单与分类两个 Tab 图标', () => {
    const { getAllByText } = render(<TabLayout />);

    expect(getAllByText('📒')).toHaveLength(2);
    expect(getAllByText('🏷️')).toHaveLength(2);
  });
});
