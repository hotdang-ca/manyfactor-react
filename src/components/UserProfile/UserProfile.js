import React, { useState, useEffect } from 'react';
import { TokenController } from '../../utils/cachedAssets';
import styled from 'styled-components';
import { useHistory } from 'react-router-dom';
import { UserController } from '../../utils/apiProxy';
import ProfileSideBar, { DETAILS_MENU, FACTORS_MENU, LOGOUT_MENU } from './ProfileSideBar';

const CodeArea = styled.div`
    background-color: #efefef;
    padding: 16px;
    border: 1px solid #acacac;
    font-family: 'Courier New', Courier, monospace;
    max-width: 40vw;
    word-break: break-all;
`;

const MainContent = styled.div`
    width: 80vw;
`;

const UserProfileContainer = styled.div`
    display: flex;
    flex-direction: row;
    height: 100vh;
    padding: 0 16px;
`;

const CredentialSetContainer = styled.div`
    display: flex;
    flex-direction: column;
`;

const CredentialSet = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    margin-top: 8px;
    margin-bottom: 8px;
    background-color: #efefef;
    padding: 8px;
`;

const CredentialLabel = styled.span`
    font-weight: bold;
`;

const CredentialValue = styled.span`
`;

const NextButton = styled.button`
  border: 1px solid black;
  background-color: white;
  width: 250px;
  padding: 16px;
  font-size: 1.4rem;
`;

const SmallButton = styled.button`
    border: 1px solid black;
    background-color: white;
    padding: 4px 16px;
    font-size: 0.8rem;
`;

function UserProfile() {
    const [ user, setUser ] = useState(null);
    const [ token, setToken ] = useState(null);
    const [ currentScreen, setCurrentScreen ] = useState(DETAILS_MENU);
    const [ message, setMessage ] = useState(null);
    const [ isLoading, setIsLoading ] = useState(false);
    const [ credential, setCredential ] = useState(null);

    const history = useHistory();

    const nameForCurrentScreen = (currentScreen) => {
        switch (currentScreen) {
            case DETAILS_MENU:
                return 'User Profile';
            case FACTORS_MENU:
                return 'Factors';
            case LOGOUT_MENU:
                return 'Sign Out';
        }
    }

    useEffect(() => {
        const token = TokenController.fetchToken();
        if (!token) {
            history.push('/');
        }

        setIsLoading(true);
        UserController.fetchUserDetails(token).then((result) => {
            setToken(token);
            setUser(result.user);
            setCredential(result.user.credential);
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
    }, []);

    const handleAddSmsClicked = () => {
        history.push('/me/enroll-sms');
    }

    const handleCurrentClicked = (currentScreen) => {
        setCurrentScreen(currentScreen);
        console.log(currentScreen);
    }

    const handleSignoutClicked = () => {
        TokenController.removeToken();
        history.push('/');
    }

    const renderCurrentScreen = (currentScreen) => {
        switch (currentScreen) {
            case DETAILS_MENU:
                return (
                    <>
                    <div>
                        <h2>{ nameForCurrentScreen(currentScreen) }</h2>
                        { user?.firstName }&nbsp;
                        { user?.lastName }
                    </div>

                    <div>
                        { isLoading ? 'Loading...' : message }
                    </div>

                    <div>
                        <h2>Token:</h2>
                        <CodeArea>{token}</CodeArea>
                    </div>
                </>
                );
            case FACTORS_MENU:
                return (
                    <>
                        <div>
                            <h2>{ nameForCurrentScreen(currentScreen) }</h2>
                        </div>
                        
                        <div>
                            { message } 
                        </div>

                        {
                            isLoading ? 'Loading...' : 
                            <CredentialSetContainer>
                                { 
                                    <CredentialSet>
                                        <CredentialLabel>Email:</CredentialLabel> <CredentialValue>{ credential?.email || 'not set' }</CredentialValue>
                                    </CredentialSet>
                                }
                                { 
                                    <CredentialSet>
                                        <CredentialLabel>SMS:</CredentialLabel>
                                        <CredentialValue>
                                            { 
                                                credential?.sms 
                                                || 
                                                <>
                                                    not set
                                                </>
                                            }
                                            &nbsp;<SmallButton onClick={handleAddSmsClicked}>{credential?.sms ? 'Change' : 'Add' }</SmallButton>
                                        </CredentialValue>
                                    </CredentialSet>
                                }
                                { 
                                    <CredentialSet>
                                        <CredentialLabel>Device:</CredentialLabel> 
                                        <CredentialValue>
                                            { 
                                                credential?.device 
                                                || 
                                                <>
                                                    not set 
                                                </>
                                            }
                                            &nbsp;<SmallButton disabled={true} onClick={() => {}}>{credential?.device ? 'Change' : 'Add' }</SmallButton>
                                        </CredentialValue>
                                    </CredentialSet>
                                }
                            </CredentialSetContainer>
                        }
                    </>
                )
            case LOGOUT_MENU:
                return (
                    <>
                        <div>
                            <h2>{ nameForCurrentScreen(currentScreen) }</h2>
                        </div>
                        <div>
                            Are you sure you want to sign out?
                        </div>
                        <div>
                            <NextButton
                                onClick={handleSignoutClicked}
                            >
                                Sign Out
                            </NextButton>
                        </div>
                    </>
                )
        }
    }

    return (
        <UserProfileContainer>
            <ProfileSideBar
                onCurrentClicked={handleCurrentClicked}
            />

            <MainContent>
                { renderCurrentScreen(currentScreen) }
            </MainContent>
        </UserProfileContainer>
    );
}

export default UserProfile;