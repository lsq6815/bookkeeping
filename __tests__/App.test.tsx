import React from 'react';
import { render } from '@testing-library/react-native';
import { Text, View } from 'react-native';

function Greeting({ name }: { name: string }) {
  return (
    <View>
      <Text>Hello, {name}!</Text>
    </View>
  );
}

describe('Greeting', () => {
  it('renders the greeting text', () => {
    const { getByText } = render(<Greeting name="World" />);
    expect(getByText('Hello, World!')).toBeTruthy();
  });
});
