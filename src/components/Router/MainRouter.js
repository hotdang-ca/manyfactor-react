import React from 'react';
import { BrowserRouter, Switch, Link, Route } from 'react-router-dom';
import styled from 'styled-components';

import Authentication from '../Authentication/Authentication';
import UserProfile from '../UserProfile/UserProfile';
import EnrollSms from '../EnrollSms/EnrollSms';
import FrontEnd from '../FrontEnd/FrontEnd';
import EnrollYubikeyOtp from '../EnrollYubikeyOtp/EnrollYubikeyOtp';
import EnrollFido2 from '../EnrollFido2/EnrollFido2';
import SignedOut from '../Authentication/SignedOut';

function MainRouter() {
    const color = localStorage.getItem('color') || 'black';

    return (
        <BrowserRouter>
                <div id="theme-provider" style={{ color : color === 'dark-mode' ? 'white' : color, backgroundColor: color === 'dark-mode' ? '#1e1f29' : 'white' }}>
                <Switch>
                    <Route path="/me/enroll-sms" exact={true}>
                        <EnrollSms />
                    </Route>

                    <Route path="/me/enroll-yubikeyotp" exact={true}>
                        <EnrollYubikeyOtp />
                    </Route>

                    <Route path="/me/enroll-fido2" exact={true}>
                        <EnrollFido2 />
                    </Route>

                    <Route path="/me" exact={true}>
                        <UserProfile />
                    </Route>

                    <Route path="/auth">
                        <Authentication />
                    </Route>
                    
                    <Route path="/signed-out">
                        <SignedOut />
                    </Route>

                    <Route path="/">
                        <FrontEnd />
                    </Route>
                </Switch>
            </div>
        </BrowserRouter>
    )
}

export default MainRouter;