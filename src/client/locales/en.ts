import { Lang } from './interface'

export const en: Lang = {
  logout: 'Sign out',
  signIn: 'Sign in to Electerm Cloud',
  signInDesc: 'Manage your sync tokens and access your saved data.',
  resources: 'Resources',
  privacy: 'Privacy Policy',
  editToken: 'Edit token',
  showToken: 'Show token',
  hideToken: 'Hide token',
  unnamedToken: 'Untitled token',
  never: 'Never',
  loginWithGitHub: 'Continue with GitHub',
  loginAgreeNotice: 'By logging in, you agree to the',
  agreement: 'Agreement',
  agreementContent: `By using this application, you agree to these terms and conditions. This application allows you to log in with your GitHub account and sync your data.

We want to assure you that your data is encrypted in our database. However, please be aware that while we take measures to protect your information, no method of transmission over the Internet or electronic storage is 100% secure.

Please note that we do not guarantee absolute data safety. You use this application at your own risk. We are not responsible for any loss, corruption, or exposure of your data, despite our best efforts to secure it.

We reserve the right to modify this agreement at any time without prior notice. It is your responsibility to review these terms periodically.

If you do not agree with these terms, please do not use this application. By clicking "Login with GitHub", you acknowledge that you have read, understood, and agree to be bound by these terms and conditions.`,
  electermCloud: 'Electerm Cloud: sync your electerm data to cloud',
  createNewToken: 'Create a new token',
  tokenName: 'Token name',
  areYouSureToRegenerate: 'Are you sure to regenerate? Old token will be deleted.',
  regenerate: 'Regenerate',
  areYouSureToDelete: 'Are you sure to delete? Data associated with this token will be deleted.',
  delete: 'Delete',
  previewData: 'Preview Data',
  downloadData: 'Download Data',
  dataEncrypted: 'Part of the data is encrypted',
  dataEncryptedDesc: 'These files were encrypted in the electerm client (AES-256-GCM) and can only be decrypted there with your sync password: ',
  lastUseTime: 'Last used',
  useCount: 'Uses',
  accessToken: 'Access Token',
  save: 'Save',
  cancel: 'Cancel',
  noTokens: 'Create a token to connect Electerm to your account.',
  copy: 'Copy',
  tokens: 'Sync tokens',
  email: 'Email',
  name: 'Name',
  backToHome: 'Back to Home',
  download: 'Download',
  dangerZone: 'Danger Zone',
  dangerZoneDesc: 'The following actions are irreversible. Please proceed with caution.',
  deleteAccount: 'Delete Account',
  deleteAccountWarn: 'Deleting your account will permanently remove all your data (including access tokens and synced data). This action cannot be undone!',
  typeToConfirm: 'Type your GitHub username to confirm',
  confirmInputMismatch: 'GitHub username does not match. Deletion aborted.',
  accountDeleted: 'Account deleted'
}
