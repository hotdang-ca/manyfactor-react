import React from 'react';
import { BrowserRouter, Switch, Link, Route } from 'react-router-dom';
import styled from 'styled-components';

import Authentication from '../Authentication/Authentication';
import UserProfile from '../UserProfile/UserProfile';
import EnrollSms from '../EnrollSms/EnrollSms';

const CenteredContainer = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
`;

function MainRouter() {
    return (
        <BrowserRouter>
            <Switch>
                <Route path="/me/enroll-sms" exact={true}>
                    <EnrollSms />
                </Route>
                <Route path="/me" exact={true}>
                    <UserProfile />
                </Route>
                <Route path="/auth">
                    <Authentication />
                </Route>
                
                <Route path="/">
                    <CenteredContainer>
                        <h1>Multifactor.io</h1>
                        <div>
                            Won't you <Link to="/auth">Signup?</Link>
                        </div>
                    </CenteredContainer>
                </Route>
            </Switch>
        </BrowserRouter>
    )
}

export default MainRouter;