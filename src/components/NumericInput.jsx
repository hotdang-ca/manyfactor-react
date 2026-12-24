import { Input } from './CommonStyles';

export default function NumericInput({ value, onChange, length = 6 }) {
    const isPhone = length === 10;
    return (
        <Input
            aria-label={isPhone ? 'Phone number' : 'Verification code'}
            autoComplete={isPhone ? 'tel-national' : 'one-time-code'}
            autoFocus
            inputMode="numeric"
            maxLength={length}
            value={value ?? ''}
            onChange={event => onChange(event.target.value.replace(/\D/g, ''))}
        />
    );
}
