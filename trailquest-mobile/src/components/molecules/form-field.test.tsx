import { screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { renderWithTheme } from '../../../tests/render';
import { FormField } from './form-field';

const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');

describe('FormField', () => {
  beforeEach(() => {
    announce.mockClear();
  });

  it('shows its label once to a screen reader, as the name of the field', async () => {
    const onChangeText = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(<FormField label="Email" onChangeText={onChangeText} />);

    await user.type(screen.getByLabelText('Email'), 'a');

    expect(onChangeText).toHaveBeenCalledWith('a');
    expect(screen.queryByText('Email')).not.toBeOnTheScreen();
    expect(screen.getByText('Email', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
  });

  it('says the error below the field and as its hint', async () => {
    await renderWithTheme(<FormField error="Enter your email" label="Email" />);

    expect(screen.getByRole('alert', { name: 'Enter your email' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Email')).toHaveProp(
      'accessibilityHint',
      'Enter your email',
    );
  });

  it('reads an error out when it appears', async () => {
    const view = await renderWithTheme(<FormField label="Email" />);
    expect(announce).not.toHaveBeenCalled();

    await view.rerender(<FormField error="Enter your email" label="Email" />);

    expect(announce).toHaveBeenCalledWith('Enter your email');
  });

  it('can be disabled', async () => {
    await renderWithTheme(<FormField disabled label="Email" />);

    expect(screen.getByLabelText('Email')).toBeDisabled();
  });
});
