import { Input } from './CommonStyles';

export default function NumericInput({ value, onChange, purpose = 'verification' }) {
    const isPhone = purpose === 'phone';
    return (
        <Input
            aria-label={isPhone ? 'Phone number' : 'Verification code'}
            autoComplete={isPhone ? 'tel-national' : 'one-time-code'}
            autoFocus
            inputMode="numeric"
            maxLength={isPhone ? 10 : 6}
            value={value ?? ''}
            onChange={event => onChange(event.target.value.replace(/\D/g, ''))}
        />
    );
}
