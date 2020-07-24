import React from 'react';
import { nameForCurrentScreen, formatSms } from '../../utils/stringHelpers';
import styled from 'styled-components';
import { SmallButton, PaddedContainer } from '../CommonStyles';
import { ChallengeTypes, UserController } from '../../utils/apiProxy';
import { TokenController } from '../../utils/cachedAssets';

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

    const handlePreferredMethodChanged = (preferredMethod) => {
        if (preferredMethod === props.preferredLoginMethod) {
            return;
        }

        UserController.update(TokenController.fetchToken(), { preferredLoginMethod: preferredMethod }).then((result) => {
            props.onUserUpdated();
        });
    }

    const renderFactorOptions = (credential) => {
        if (!credential) {

        }
        const { email, sms, yubikeyIdentifier, fidoCredentialId } = credential;
        const { preferredLoginMethod } = props;

        const usedFactors = [];
        if (email) {
            usedFactors.push({email, type: ChallengeTypes.EMAIL});
        }
        if (sms) {
            usedFactors.push({sms, type: ChallengeTypes.SMS});
        }
        if (yubikeyIdentifier) {
            usedFactors.push({yubikeyIdentifier, type: ChallengeTypes.YUBIKEYOTP});
        }
        if (fidoCredentialId) {
            usedFactors.push({fidoCredentialId, type: ChallengeTypes.FIDO});
        }

        return usedFactors.map((factor) => {
            let isPreferred = preferredLoginMethod === factor.type
            return (
                <div
                    key={factor.type}
                    tabIndex={0}
                    onClick={() => handlePreferredMethodChanged(factor.type)}
                    style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16, margin: 16, width: 128, height: 128, borderRadius: 8, borderWidth: isPreferred ? 3 : 1, borderStyle: 'solid', fontWeight: isPreferred ? 'bold' : 'regular' }}
                >
                    { factor.type }
                </div>
            )
        });
    }

    if (!props.credential) {
        return (
        <>
            <div>
                <h2>{ nameForCurrentScreen(props.currentScreen) }</h2>
            </div>
            <p>No credentials were returned.</p>
        </>);
    }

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
                <>
                    <CredentialSetContainer>
                        <CredentialSet>
                            <CredentialLabel>Email:</CredentialLabel>
                            <CredentialValue>{ props.credential?.email || 'not set' }</CredentialValue>
                        </CredentialSet>
                    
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

                
                        <CredentialSet>
                            <CredentialLabel>FIDO Hardware:</CredentialLabel> 
                            <CredentialValue>
                                { 
                                // TODO: this should be the device manfacturer, at some point...
                                    <>
                                        { props.credential?.fidoCredentialId ? 'Enrolled' : 'not set' }
                                    </>
                                }
                                &nbsp;<SmallButton onClick={props.onFido2Clicked}>{props.credential?.fidoCredentialId ? 'Change' : 'Add' }</SmallButton>
                            </CredentialValue>
                        </CredentialSet>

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
                    
                </CredentialSetContainer>
                    <PaddedContainer>
                        <h3>Preferred Login Factor</h3>
                        <p>You can set your preferred login factor:</p>
                        <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
                            { renderFactorOptions(props.credential) }
                        </div>
                    </PaddedContainer>
                </>
            }
        </>
    );
}

export default FactorsScreen;