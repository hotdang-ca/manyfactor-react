import React from 'react';
import { nameForCurrentScreen, formatSms } from '../../utils/stringHelpers';
import styled from 'styled-components';
import { SmallButton } from '../CommonStyles';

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

function FactorsScreen(props) {
    return (
        <>
            <div>
                <h2>{ nameForCurrentScreen(props.currentScreen) }</h2>
            </div>

            <div>
                <p>This is the multifactor accounts page.</p>
                <p>Here, you can see the different accounts you can manage, and which ones are used for authentication on Manyfactor.io, as well as which are used for redirects.</p>
            </div>

            <div>
                { props.message } 
            </div>
            {
                props.isLoading ? 'Loading...' : 
                <CredentialSetContainer>
                    { 
                        <CredentialSet>
                            <CredentialLabel>Email:</CredentialLabel>
                            <CredentialValue>{ props.credential?.email || 'not set' }</CredentialValue>
                        </CredentialSet>
                    }
                    { 
                        <CredentialSet>
                            <CredentialLabel>SMS:</CredentialLabel>
                            <CredentialValue>
                                { 
                                    props.credential?.sms && <><strong>+1 </strong>{ formatSms(props.credential.sms) }</>
                                    || 
                                    <>
                                        not set
                                    </>
                                }
                                &nbsp;<SmallButton onClick={props.onAddSmsClicked}>{props.credential?.sms ? 'Change' : 'Add' }</SmallButton>
                            </CredentialValue>
                        </CredentialSet>
                    }
                    { 
                        <CredentialSet>
                            <CredentialLabel>YubiKey OTP:</CredentialLabel> 
                            <CredentialValue>
                                { 
                                    props.credential?.yubikeyIdentifier 
                                    || 
                                    <>
                                        not set 
                                    </>
                                }
                                &nbsp;<SmallButton onClick={props.onYubikeyOtpClicked}>{props.credential?.yubikeyIdentifier ? 'Change' : 'Add' }</SmallButton>
                            </CredentialValue>
                        </CredentialSet>
                    }
                    { 
                        <CredentialSet>
                            <CredentialLabel>Device:</CredentialLabel> 
                            <CredentialValue>
                                { 
                                    props.credential?.device 
                                    || 
                                    <>
                                        not set 
                                    </>
                                }
                                &nbsp;<SmallButton disabled={true} onClick={() => {}}>{props.credential?.device ? 'Change' : 'Add' }</SmallButton>
                            </CredentialValue>
                        </CredentialSet>
                    }
                </CredentialSetContainer>
            }
        </>
    );
}

export default FactorsScreen;