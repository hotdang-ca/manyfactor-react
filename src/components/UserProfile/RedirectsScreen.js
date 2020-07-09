import React from 'react';
import { nameForCurrentScreen } from '../../utils/stringHelpers';

function RedirectsScreen(props) {
    const { isLoading, message, currentScreen } = props;

    return (
        <>
            <div>
                <h2> { nameForCurrentScreen(currentScreen) }</h2>
            </div>

            <div>
                <p>Redirects are a unique feature, in which you can specify a primary 2FA destination, such as an email address or SMS, and have that redirected to one of your MFA accounts.</p>
            </div>

            <div>
                { isLoading ? 'Loading...' : message }
            </div>
        </>
    );
}

export default RedirectsScreen;