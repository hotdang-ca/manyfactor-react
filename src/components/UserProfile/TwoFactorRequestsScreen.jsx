import React, { useEffect, useState } from 'react';
import { nameForCurrentScreen } from '../../utils/stringHelpers';
import { RedirectsController } from '../../utils/apiProxy';
import { ChromelessButton, ScreenContainer } from '../CommonStyles';

function TwoFactorRequestsScreen({ currentScreen, onScreenChanged }) {
    const [inbox, setInbox] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let active = true;
        RedirectsController.listInbox()
            .then(result => { if (active) setInbox(result); })
            .catch(error => { if (active) setError(error.message); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    async function update(id, operation) {
        setLoading(true);
        setError(null);
        try {
            const messages = await operation();
            setInbox(previous => ({ ...previous, [id]: messages }));
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <ScreenContainer>
            <h2>{nameForCurrentScreen(currentScreen)}</h2>
            {error && <p role="alert">{error}</p>}
            {loading && <p>Loading...</p>}
            {!loading && !error && !Object.values(inbox).flat().length &&
                <p>Nothing here. You can <ChromelessButton onClick={onScreenChanged}>set up a redirect</ChromelessButton>.</p>}
            {Object.entries(inbox).map(([id, messages]) => messages.length > 0 && (
                <div key={id}>
                    <h3>{messages[0].name}</h3>
                    {messages.map(message => (
                        <div key={message.id}>
                            <strong>{message.from}</strong>
                            {message.body !== undefined && <pre>{message.body}</pre>}
                            <ChromelessButton disabled={loading} onClick={() => update(id, async () => {
                                if (message.body === undefined) await RedirectsController.deleteOpenRequest(message.id);
                                return messages.filter(item => item.id !== message.id);
                            })}>Clear</ChromelessButton>
                        </div>
                    ))}
                    {messages[0].body === undefined &&
                        <ChromelessButton disabled={loading} onClick={() => update(id, () => RedirectsController.consumeInbox(id))}>
                            View all messages for this Redirect once
                        </ChromelessButton>}
                </div>
            ))}
        </ScreenContainer>
    );
}

export default TwoFactorRequestsScreen;
