import React, { useState } from 'react';
import { LargeButton, PaddedContainer, LargeBlockText, FlexRow, FullWidthDiv, StyledSelect } from '../CommonStyles';

import { nameForCurrentScreen, formatSms } from '../../utils/stringHelpers';

function RedirectsScreen(props) {
    const { isLoading, message, currentScreen, credential } = props;
    const [ currentStep, setCurrentStep ] = useState(null);
    const [ source, setSource ] = useState(null);
    const [ destination, setDestination] = useState(null);

    const renderStep = (currentStep) => {
        switch (currentStep) {
            case 'selectProvider':
                return (
                    <>
                        <div>
                            <h3>Select a provider</h3>
                            <select disabled={true}>
                                <option>-- select a provider --</option>
                                <option>Twilio</option>
                                <option>Twitter</option>
                                <option>Facebook</option>
                                <option>Github</option>
                            </select>
                        </div>
                        <div>
                            <em>Provider mixins coming soon!</em>
                        </div>

                        <LargeBlockText>
                            or
                        </LargeBlockText>

                        <PaddedContainer>
                            <h3>Add a custom redirect</h3>
                            <FlexRow>
                                <FullWidthDiv>
                                    <StyledSelect
                                        onChange={(e) => setSource(e.target.value)}
                                    >
                                        <option value="">-- select --</option>
                                        <option value="email-challenge">An Email 2FA Challenge</option>
                                        <option value="sms-challenge">An SMS 2FA Challenge</option>
                                    </StyledSelect>
                                </FullWidthDiv>

                                <FullWidthDiv>
                                    redirects to
                                </FullWidthDiv>

                                <FullWidthDiv>
                                    <StyledSelect
                                        onChange={(e) => setDestination(e.target.value)}
                                    >
                                        <option value="">-- select --</option>
                                        { credential?.email && <option value={credential.email}>Your Email Address ({credential.email})</option> }
                                        <option value="custom-email">A custom Email Address</option>
                                        { credential?.sms && <option value={credential.sms}>Your SMS ({formatSms(credential.sms)})</option> }
                                        <option value="custom-sms">A custom SMS</option>
                                    </StyledSelect>
                                </FullWidthDiv>
                            </FlexRow>
                        </PaddedContainer>

                        <PaddedContainer>
                            <FlexRow>
                                <LargeButton
                                    disabled={!source || !source.length || !destination || !destination.length}
                                >
                                    Next
                                </LargeButton>
                            </FlexRow>
                        </PaddedContainer>
                    </>
                );
            default:
                return (
                    <div>
                        { 
                            !isLoading && 
                            <LargeButton
                                onClick={ () => setCurrentStep('selectProvider') }
                            >
                                Add your first redirect
                            </LargeButton>
                        }
                    </div>
                );
        }
    }
    return (
        <>
            <div>
                <h2> { nameForCurrentScreen(currentScreen) }</h2>
            </div>

            <div>
                <p>Redirects are a unique feature, in which you can specify a primary 2FA destination, such as an email address or SMS, and have that redirected to one of your MFA accounts.</p>
            </div>

            <div>
                { isLoading ? 'Loading...' : message }
            </div>

            {
                renderStep(currentStep)
            }
        </>
    );
}

export default RedirectsScreen;