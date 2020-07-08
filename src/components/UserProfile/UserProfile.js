import React, { useState, useEffect } from 'react';
import { TokenController } from '../../utils/cachedAssets';
import styled from 'styled-components';
import { useHistory } from 'react-router-dom';
import { UserController } from '../../utils/apiProxy';
import ProfileSideBar, { DETAILS_MENU, FACTORS_MENU } from './ProfileSideBar';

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
    width: 100vw;
`;

function UserProfile() {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [currentScreen, setCurrentScreen] = useState(DETAILS_MENU);
    const [ message, setMessage ] = useState(null);
    const [ isLoading, setIsLoading ] = useState(false);

    const history = useHistory();

    const nameForCurrentScreen = (currentScreen) => {
        switch (currentScreen) {
            case DETAILS_MENU:
                return 'User Profile';
            case FACTORS_MENU:
                return 'Factors';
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

    const handleCurrentClicked = (currentScreen) => {
        setCurrentScreen(currentScreen);
        console.log(currentScreen);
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