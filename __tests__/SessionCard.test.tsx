import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SessionCard } from '@/components/ui';
import { sessions } from './fixtures/sessions';

test('shows booking and conflict labels when applicable', async () => {
  const view = await render(<SessionCard session={sessions[0]!} booked conflict onPress={jest.fn()} />);
  expect(view.getByText('Data Structures')).toBeTruthy();
  expect(view.getByText('Booked')).toBeTruthy();
  expect(view.getByText('Conflict')).toBeTruthy();
});
test('opens the selected session without badges for an unbooked card', async () => {
  const onPress = jest.fn();
  const view = await render(<SessionCard session={sessions[1]!} booked={false} conflict={false} onPress={onPress} />);
  expect(view.queryByText('Booked')).toBeNull();
  await fireEvent.press(view.getByRole('button'));
  expect(onPress).toHaveBeenCalledWith(2);
});
