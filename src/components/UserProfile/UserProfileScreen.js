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

            <h3>What next?</h3>
            <p>To further secure your account login, head to the <strong>Login Security</strong> screen.</p>
            <p>To set up a 2FA redirector (allowing you to use an account we set you up with, instead of your personal email or phone), head to the <strong>Redirects</strong> screen.</p>
            <p>To see 2FA requests you've received, head to the <strong>2FA Requests</strong> screen.</p>
            <p>To set up your Manyfactor Authenticator, head to the <strong>Cloud Authenticator</strong> screen.</p>

        </ScreenContainer>
    );
}

export default UserProfileScreen;