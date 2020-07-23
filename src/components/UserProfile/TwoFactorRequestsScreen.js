import React from 'react';
import { nameForCurrentScreen } from '../../utils/stringHelpers';
import TwoFactorRequests from '../TwoFactorRequests/TwoFactorRequests';

function TwoFactorRequestsScreen(props) {

    return (
        <div>
            <h2>{ nameForCurrentScreen(props.currentScreen) }</h2>
            <TwoFactorRequests />
        </div>
    )
}

export default TwoFactorRequestsScreen;
