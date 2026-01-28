/*
    Corpus Forge Authentication Handler
    Wraps Google Identity Services (GIS) for implicit grant flow.
*/

class AuthHandler {
    constructor(config) {
        this.clientId = config.clientId;
        this.scopes = config.scopes || 'https://www.googleapis.com/auth/youtube.force-ssl';
        this.tokenClient = null;
        this.accessToken = null;
        this.onSignIn = config.onSignIn || (() => { });
    }

    init() {
        return new Promise((resolve, reject) => {
            const loadGapi = new Promise((res) => {
                if (window.gapi) return res();
                const script = document.createElement('script');
                script.src = 'https://apis.google.com/js/api.js';
                script.onload = () => gapi.load('client', res);
                document.body.appendChild(script);
            });

            const loadGis = new Promise((res) => {
                if (window.google) return res();
                const script = document.createElement('script');
                script.src = 'https://accounts.google.com/gsi/client';
                script.onload = res;
                document.body.appendChild(script);
            });

            Promise.all([loadGapi, loadGis]).then(() => {
                this.initTokenClient();
                // Initialize GAPI Client
                gapi.client.init({
                    'clientId': this.clientId,
                    'discoveryDocs': ["https://www.googleapis.com/discovery/v1/apis/youtube/v3/rest"],
                }).then(resolve);
            }).catch(reject);
        });
    }

    initTokenClient() {
        console.log("Initializing Token Client with ID:", this.clientId);
        this.tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: this.clientId,
            scope: this.scopes,
            callback: (response) => {
                if (response.error !== undefined) {
                    throw response;
                }
                this.accessToken = response.access_token;
                console.log("OAuth Token Received");
                this.onSignIn(this.accessToken);
            },
        });
    }

    signIn() {
        if (!this.tokenClient) {
            console.error("Auth Client not initialized yet.");
            return;
        }
        // Request token
        this.tokenClient.requestAccessToken();
    }

    getToken() {
        return this.accessToken;
    }
}
