import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useHistory } from 'react-router-dom';

import ProfileSideBar, { DETAILS_MENU, FACTORS_MENU, LOGOUT_MENU, REDIRECTS_MENU, AUTHENTICATOR_MENU, REQUESTS_MENU } from './ProfileSideBar';
import FactorsScreen from './FactorsScreen';
import SignoutScreen from './SignoutScreen';

import RedirectsScreen from '../Redirects/RedirectsScreen';

import { TokenController } from '../../utils/cachedAssets';
import { UserController } from '../../utils/apiProxy';
import UserProfileScreen from './UserProfileScreen';
import TwoFactorRequestsScreen from './TwoFactorRequestsScreen';
import { ScreenContainer, MainContent } from '../CommonStyles';

const UserProfileContainer = styled.div`
    display: flex;
    flex-direction: row;
    height: 100vh;
    padding: 0 16px;
`;

function UserProfile() {
    const [ user, setUser ] = useState(null);
    const [ token, setToken ] = useState(null);
    const [ currentScreen, setCurrentScreen ] = useState(DETAILS_MENU);
    const [ message, setMessage ] = useState(null);
    const [ isLoading, setIsLoading ] = useState(false);
    const [ credential, setCredential ] = useState(null);
    const [ redirects, setRedirects ] = useState(null);

    const history = useHistory();

    useEffect(() => {
        const token = TokenController.fetchToken();

        if (token) {
            setIsLoading(true);
            UserController.fetchUserDetails(token).then((result) => {
                setUser(result.user);
                setCredential(result.user.credential);
                setRedirects(result.user.redirects);
                setToken(token);
                setIsLoading(false);
            }).catch((error) => {
                setIsLoading(false);
                const errorJsx = 
                <>
                    { error.message}<br/>
                    <button onClick={() => history.push('/auth')}>Log in again.</button>
                </>
    
                setMessage(errorJsx);
            });
        } else {
            history.push('/signed-out');
        }
    }, []);

    const handleAddSmsClicked = () => {
        history.push('/me/enroll-sms');
    }

    const handleYubikeyOtpClicked = () => {
        history.push('/me/enroll-yubikeyotp');
    }

    const handleCurrentClicked = (currentScreen) => {
        setCurrentScreen(currentScreen);
    }

    const handleSignoutClicked = () => {
        TokenController.removeToken();
        history.push('/signed-out');
    }

    const handleFido2Clicked = () => {
        history.push('/me/enroll-fido2');
    }

    const handleRedirectAdded = () => {
        setIsLoading(true);

        UserController.fetchUserDetails(token).then((result) => {
            setUser(result.user);
            setCredential(result.user.credential);
            setRedirects(result.user.redirects);
            setToken(token);
            setIsLoading(false);

            setCurrentScreen(DETAILS_MENU);
        }).catch((error) => {
            setIsLoading(false);
            const errorJsx = 
            <>
                { error.message}<br/>
                <button onClick={() => history.push('/auth')}>Log in again.</button>
            </>

            setMessage(errorJsx);
            setCurrentScreen(DETAILS_MENU);
        });
    }

    const handleUserUpdated = () => {
        setIsLoading(true);
        UserController.fetchUserDetails(token).then((result) => {
            setUser(result.user);
            setCredential(result.user.credential);
            setRedirects(result.user.redirects);
            setToken(token);
            setIsLoading(false);
        }).catch((error) => {
            setIsLoading(false);
            const errorJsx = 
            <>
                { error.message}<br/>
                <button onClick={() => history.push('/auth')}>Log in again.</button>
            </>

            setMessage(errorJsx);
        });
    }
    
    const renderCurrentScreen = (currentScreen) => {
        switch (currentScreen) {
            case REQUESTS_MENU:
                return (
                    <>
                        <TwoFactorRequestsScreen
                            user={user}
                            currentScreen={currentScreen}
                            isLoading={isLoading}
                            redirects={redirects}
                            onScreenChanged={(screen) => setCurrentScreen(REDIRECTS_MENU)}
                            onRedirectDeleted={handleUserUpdated}
                        />
                    </>
                )
            case AUTHENTICATOR_MENU:
                return (
                    <ScreenContainer>
                        <h2>Cloud Authenticator</h2>
                        <p>This is where your cloud authenticator lives, providing TOTP authentication, with safe backup in the cloud</p>
                        <p>As you can see, we're not quite set up yet.</p>
                    </ScreenContainer>
                );
            case REDIRECTS_MENU:
                return (
                    <>
                        <RedirectsScreen
                            isLoading={isLoading}
                            currentScreen={currentScreen}
                            message={message}
                            credential={credential}
                            user={user}
                            redirects={redirects}
                            onDoneClicked={handleRedirectAdded}
                            onUserUpdated={handleUserUpdated}
                        />
                        <p>As you can see, we're not quite set up yet.</p>
                    </>
                );

            case DETAILS_MENU:
                return (
                    <UserProfileScreen
                        isLoading={isLoading}
                        message={message}
                        currentScreen={currentScreen}
                        token={token}
                        user={user}
                    />
                );
            case FACTORS_MENU:
                return (
                    <FactorsScreen 
                        currentScreen={currentScreen}
                        message={message}
                        isLoading={isLoading}
                        credential={credential}
                        preferredLoginMethod={user?.preferredLoginMethod}
                        onAddSmsClicked={handleAddSmsClicked}
                        onYubikeyOtpClicked={handleYubikeyOtpClicked}
                        onUserUpdated={handleUserUpdated}
                        onFido2Clicked={handleFido2Clicked}
                    />
                )
            case LOGOUT_MENU:
                return (
                    <SignoutScreen
                        currentScreen={currentScreen}
                        handleSignoutClicked={handleSignoutClicked}
                    />
                )
        }
    }

    return (
        <UserProfileContainer>
            <ProfileSideBar
                onCurrentClicked={handleCurrentClicked}
                currentScreen={currentScreen}
            />

            <MainContent>
                { renderCurrentScreen(currentScreen) }
            </MainContent>
        </UserProfileContainer>
    );
}

export default UserProfile;