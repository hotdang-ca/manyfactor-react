import React, { useState, useEffect } from 'react';
import { TokenController } from '../../utils/cachedAssets';
import styled from 'styled-components';
import { useHistory } from 'react-router-dom';
import { UserController } from '../../utils/apiProxy';

const CodeArea = styled.div`
    background-color: #efefef;
    padding: 16px;
    border: 1px solid #acacac;
    font-family: 'Courier New', Courier, monospace;
    max-width: 40vw;
    word-break: break-all;
`;

function UserProfile() {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const history = useHistory();

    useEffect(() => {
        const token = TokenController.fetchToken();
        if (!token) {
            history.push('/');
        }

        // if (!user) {
            UserController.fetchUserDetails(token).then((result) => {
                setToken(token);
                setUser(result.user);
            }).catch((error) => {
                console.log(error);
            });
        // }
    }, []);

    return (
        <div>
            <h1>
                I am user profile: 
            </h1>
            <div>
                <h2>User Details:</h2>
                { user?.firstName }&nbsp;
                { user?.lastName }
            </div>
            <div>
                <h2>Token:</h2>
                <CodeArea>{token}</CodeArea>
            </div>
        </div>
    );
}

export default UserProfile;