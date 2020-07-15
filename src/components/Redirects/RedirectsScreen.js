import React, { useState } from 'react';
import randomWords from 'random-words';
import { useHistory } from 'react-router-dom';

import {
    LargeButton,
    PaddedContainer,
    LargeBlockText,
    FlexRow,
    FullWidthDiv,
    StyledSelect,
    Form,
    Input,
    PaddedFullWidthDiv,
    ChromelessButton,
} from '../CommonStyles';

import { nameForCurrentScreen, formatSms } from '../../utils/stringHelpers';
import { RedirectsController, ChallengeTypes } from '../../utils/apiProxy';

const SOURCE_EMAIL = 'email-challenge';
const SOURCE_SMS = 'sms-challenge';

function RedirectsScreen(props) {
    const { isLoading, message, currentScreen, credential } = props;
    const [ currentStep, setCurrentStep ] = useState(null);
    const [ source, setSource ] = useState(null);
    const [ sourceRegion, setSourceRegion ] = useState('any');
    const [ destination, setDestination] = useState(null);
    const [ sourceType, setSourceType ] = useState(null);
    const [ destinationType, setDestinationType ] = useState(null);
    const [ fee, setFee ] = useState(null);
    const [ isSaving, setIsSaving ] = useState(false);

    const history = useHistory();

    const handleSelectRedirectTypesClicked = () => {
        setCurrentStep('selectSourceSettings');
    }

    const handleSelectSourceSMSClicked = () => {
        setSource('3069922727');
        setSourceType(ChallengeTypes.SMS);
        setCurrentStep('selectDestinationSettings');
    }

    const handleSelectSourceEmailClicked = () => {
        const generatedEmail = `${randomWords(3).join('-')}@manyfactor.io`;
        setSource(generatedEmail);
        setSourceType(ChallengeTypes.EMAIL);
        setCurrentStep('selectDestinationSettings');
    }

    const handleSetDestinationClicked = () => {
        setCurrentStep('review');
    }

    const handleSaveRedirectClicked = () => {
        setIsSaving(true);

        RedirectsController.add({
            source,
            destination,
            destinationType,
            sourceType,
        }, props.user.id).then((newRedirect) => {
            console.log(newRedirect);
            setIsSaving(false);
            setCurrentStep('done');
        });
    }

    const handleDestinationChanged = (e) => {
        const { value } = e.target;
        
        if (value === credential?.sms) {
            setDestinationType(ChallengeTypes.SMS);
            setDestination(credential.sms);
        } else if (value === credential?.email) {
            setDestinationType(ChallengeTypes.EMAIL);
            setDestination(credential.email);
        } else if (value === ChallengeTypes.EMAIL) {
            setDestinationType(ChallengeTypes.EMAIL);
            setDestination(SOURCE_EMAIL);
        } else if (value === ChallengeTypes.SMS) {
            setDestinationType(ChallengeTypes.SMS);
            setDestination(SOURCE_SMS);
        }
    }

    const handleSourceChanged = (e) => {
        const { value } = e.target;
        setSourceType(value);
    }

    const valueForDestination = () => {
        if (credential) {
            if (destination === credential?.email) {
                return credential?.email;
            } else if (destination === credential?.sms) {
                return credential?.sms;
            }
        }

        return destinationType;
    }

    const handleDoneClicked = () => {
        props.onDoneClicked();
    }

    const handleDeleteRedirect = (redirectId) => {
        if (window.confirm('Are you sure you want to delete this?')) {
            RedirectsController.delete(redirectId, props.user.id).then((_) => {
                props.onUserUpdated();
            });
        }
    }

    const renderRedirectHome = () => {
        const { redirects } = props;
        if (!redirects) {
            return null;
        }

        const redirectsJsx = redirects.map((redirect) => {
            const sourceJsx = redirect.sourceType === ChallengeTypes.SMS ? formatSms(redirect.source) : redirect.source;
            const destinationJsx = redirect.destinationType === ChallengeTypes.SMS ? formatSms(redirect.destination) : redirect.destination;

            return (
                <FlexRow key={redirect.id}>
                    <div style={{ width: '100%'}}>
                        <strong>{sourceJsx}</strong>
                    </div>
                    <div style={{ width: '50%'}}>
                        is forwarded to
                    </div>
                    <div style={{ width: '100%'}}>
                        <strong>{destinationJsx}</strong>
                    </div>
                    <div>
                        <FlexRow>
                            <ChromelessButton>
                                update
                            </ChromelessButton>
                            &nbsp;|&nbsp;
                            <ChromelessButton
                                onClick={() => handleDeleteRedirect(redirect.id)}
                            >
                                delete
                            </ChromelessButton>
                        </FlexRow>
                    </div>
                </FlexRow>
            )
        });

        return (
            <>
            <PaddedContainer>
                { redirectsJsx }
            </PaddedContainer>
            <LargeButton
                onClick={ () => setCurrentStep('selectProvider') }
            >
                Add {redirects && redirects.length ? 'another' : 'your first' } redirect
            </LargeButton>
            </>
        )
    }
    const renderStep = (currentStep) => {
        switch (currentStep) {
            case 'done':
                return  (
                    <>
                        <h3>Done</h3>
                        <PaddedContainer>
                            <p>Your redirect is ready to use!</p>
                            <LargeButton
                                onClick={handleDoneClicked}
                            >
                                Back to Profile
                            </LargeButton>
                        </PaddedContainer>
                    </>
                )
            case 'review':
                return (
                    <>
                        <h3>
                            Review your Redirect
                        </h3>
                        <PaddedContainer>
                            <p>You have chosen an incoming {sourceType} 2FA request that will be delivered to <strong>{(sourceType === ChallengeTypes.EMAIL ? source : formatSms(source))}</strong>.</p>
                            <p>We will redirect that message to your {destinationType} at <strong>{(destinationType === ChallengeTypes.EMAIL ? destination : formatSms(destination))}</strong>.</p>
                            <p>There will be a fee of <strong>${fee || '0.00'}</strong></p>
                        </PaddedContainer>
                        <PaddedContainer>
                            <FlexRow>
                                <LargeButton onClick={() => setCurrentStep('selectDestinationSettings')}>
                                    Back
                                </LargeButton>

                                <LargeButton
                                    disabled={isSaving}
                                    onClick={handleSaveRedirectClicked}
                                >
                                    Save
                                </LargeButton>
                            </FlexRow>
                        </PaddedContainer>
                    </>
                );
            case 'selectDestinationSettings':
                return (
                    <>    
                        <h3>Configure the destination</h3>
                        <p>We will send incoming messages to <strong>{ (destinationType === ChallengeTypes.SMS ? formatSms(destination) : destination )|| <>the value below</>}</strong></p>

                        <Form>
                            <Input
                                type="email"
                                placeholder="your email address"
                                onChange={(e) => setDestination(e.target.value)}
                                value={destination === SOURCE_EMAIL ? '' : destination}
                            />
                        </Form>

                        <PaddedContainer>
                            <FlexRow>
                                <LargeButton onClick={() => setCurrentStep('selectSourceSettings')}>
                                    Back
                                </LargeButton>

                                <LargeButton
                                    onClick={handleSetDestinationClicked}
                                    disabled={destination === ''}
                                >
                                    Next
                                </LargeButton>
                            </FlexRow>
                        </PaddedContainer>
                    </>
                )
            case 'selectSourceSettings':
                return (
                    <>
                        <h3>Configure the source</h3>
                        <p>You have selected { sourceType } as the source.</p>
                        
                        { 
                            sourceType === ChallengeTypes.SMS ?
                            <>
                                <PaddedContainer>
                                    <p>Select a region:</p>
                                    <StyledSelect disabled={true} onChange={(e) => setSourceRegion(e.target.value)}>
                                        <option value="any">Doesn't matter</option>
                                        <option value="ab">Alberta</option>
                                        <option value="bc">British Columbia</option>
                                        <option value="mb">Manitoba</option>
                                        <option value="nb">New Brunswick</option>
                                        <option value="nf">Newfoundland/Labrador</option>
                                        <option value="ns">Nova Scotia</option>
                                        <option value="nt">Nunavut</option>
                                        <option value="on">Ontario</option>
                                        <option value="qc">Quebec</option>
                                        <option value="pe">Prince Edward Island</option>
                                        <option value="sk">Saskatchewan</option>
                                        <option value="yk">Yukon/North West Territories</option>
                                    </StyledSelect>                                
                                    <p>Actually, during the beta, we will use: <strong>{formatSms('3069922727')}</strong></p>
                                </PaddedContainer>
                            </>
                            :
                            <>
                                <p>We will generate an email address for you.</p>
                            </>
                        }

                        <PaddedContainer>
                            <FlexRow>
                                <LargeButton onClick={() => setCurrentStep('selectProvider')}>
                                    Back
                                </LargeButton>

                                <LargeButton
                                    onClick={sourceType === ChallengeTypes.SMS ? handleSelectSourceSMSClicked : handleSelectSourceEmailClicked}
                                    disabled={!sourceRegion}
                                >
                                    Next
                                </LargeButton>
                            </FlexRow>
                        </PaddedContainer>

                    </>
                )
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
                                        onChange={handleSourceChanged}
                                        value={sourceType}
                                    >
                                        <option value="">-- select --</option>
                                        <option value={ChallengeTypes.EMAIL}>An Email 2FA Challenge</option>
                                        <option value={ChallengeTypes.SMS}>An SMS 2FA Challenge</option>
                                    </StyledSelect>
                                </FullWidthDiv>

                                <FullWidthDiv>
                                    redirects to
                                </FullWidthDiv>

                                <FullWidthDiv>
                                    <StyledSelect
                                        value={valueForDestination()}
                                        onChange={handleDestinationChanged}
                                    >
                                        <option value="">-- select --</option>
                                        { credential?.email && <option value={credential.email}>Your Email Address ({credential.email})</option> }
                                        <option value={ChallengeTypes.EMAIL}>A custom Email Address</option>
                                        { credential?.sms && <option value={credential.sms}>Your SMS ({formatSms(credential.sms)})</option> }
                                        <option value={ChallengeTypes.SMS}>A custom SMS</option>
                                    </StyledSelect>
                                </FullWidthDiv>
                            </FlexRow>
                        </PaddedContainer>

                        <PaddedContainer>
                            <FlexRow>
                                <LargeButton
                                    disabled={!sourceType || !destinationType}
                                    onClick={handleSelectRedirectTypesClicked}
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
                            !isLoading && renderRedirectHome()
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
                { isLoading || props.isLoading ? 'Loading...' : message }
            </div>

            {
                props.isLoading ? null : renderStep(currentStep)
            }
        </>
    );
}

export default RedirectsScreen;