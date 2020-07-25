import React from 'react';
import { nameForCurrentScreen } from '../../utils/stringHelpers';
import { CodeArea, ScreenContainer } from '../CommonStyles';

function UserProfileScreen(props) {
    const { currentScreen, user, isLoading, message, token } = props;

    return (
        <ScreenContainer>
            <div>
                <h2>{ nameForCurrentScreen(currentScreen) }</h2>
            </div>

            <div>
                <p>This is your user profile. Some day, we will let you edit it.</p>
            </div>

            <div>
                { isLoading ? 'Loading...' : message }
            </div>

            { 
            user && token && 
                <> 
                    <div>
                        <h3>User Details:</h3>
                        <p>
                            { user?.firstName }&nbsp;
                            { user?.lastName }
                        </p>
                    </div>

                    {/* <div>
                        <h3>Token:</h3>
                        <CodeArea>{token}</CodeArea>
                    </div> */}
                </>
            }
        </ScreenContainer>
    );
}

export default UserProfileScreen;