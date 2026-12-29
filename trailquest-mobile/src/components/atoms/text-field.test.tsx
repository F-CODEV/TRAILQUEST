import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { palettes } from '@/theme/colors';
import { borderWidth, touchTarget } from '@/theme/layout';

import { renderWithTheme } from '../../../tests/render';
import { TextField } from './text-field';

const scheme = jest.spyOn(ReactNative, 'useColorScheme');

describe('TextField', () => {
  beforeEach(() => {
    scheme.mockReturnValue('light');
  });

  it('is found by its name and receives what is typed', async () => {
    const onChangeText = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(<TextField label="Email" onChangeText={onChangeText} />);

    await user.type(screen.getByLabelText('Email'), 'ana');

    expect(onChangeText).toHaveBeenLastCalledWith('ana');
    expect(screen.getByLabelText('Email')).toBeEnabled();
    expect(screen.getByLabelText('Email')).toHaveStyle({ minHeight: touchTarget.min });
  });

  it('cannot be edited while disabled', async () => {
    const onChangeText = jest.fn();
    const user = userEvent.setup();
    await renderWithTheme(
      <TextField disabled label="Email" onChangeText={onChangeText} />,
    );

    await user.type(screen.getByLabelText('Email'), 'ana');

    expect(onChangeText).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Email')).toBeDisabled();
  });

  it.each(['light', 'dark'] as const)('marks the focus in %s', async (name) => {
    scheme.mockReturnValue(name);
    await renderWithTheme(<TextField label="Email" />);
    const field = screen.getByLabelText('Email');

    await fireEvent(field, 'focus');

    expect(field).toHaveStyle({
      borderColor: palettes[name].ink,
      borderWidth: borderWidth.thick,
    });

    await fireEvent(field, 'blur');

    expect(field).toHaveStyle({
      borderColor: palettes[name].line,
      borderWidth: borderWidth.thin,
    });
  });

  it.each(['light', 'dark'] as const)('marks an invalid value in %s', async (name) => {
    scheme.mockReturnValue(name);

    await renderWithTheme(<TextField invalid label="Email" />);

    expect(screen.getByLabelText('Email')).toHaveStyle({
      borderColor: palettes[name].lost,
      color: palettes[name].ink,
    });
  });
});
