import React from 'react';
import { CenteredContainer } from '../CommonStyles';
import { Link } from 'react-router-dom';

import logo from '../logo.png';

function FrontEnd() {
    return (
        <CenteredContainer>
            <img src={logo} alt="Manyfactor.io"/>
            <div>
                Won't you <Link to="/auth">Signup?</Link>
            </div>
        </CenteredContainer>
    )
}

export default FrontEnd;