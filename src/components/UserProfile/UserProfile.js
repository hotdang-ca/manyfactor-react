import React, { useState, useEffect } from 'react';
import { TokenController } from '../../utils/cachedAssets';
import styled from 'styled-components';

const CodeArea = styled.pre`
    background-color: #efefef;
    padding: 16px;
    border: 1px solid #acacac;
`;

function UserProfile() {
    const [user, setUser] = useState({});
    const [token, setToken] = useState({});

    useEffect(() => {
        const token = TokenController.fetchToken();
        setToken(token);
    });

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
                <CodeArea>{JSON.stringify(token, null, '\t')}</CodeArea>
            </div>
        </div>
    );
}

export default UserProfile;