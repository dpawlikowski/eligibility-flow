import type { User, StoredCredential, FlowSubmission } from "./types";

const users = new Map<string, User>();
const credentialsByUserId = new Map<string, StoredCredential[]>();
const credentialsById = new Map<string, StoredCredential>();
const submissions = new Map<string, FlowSubmission>();

export const db = {
  getUserByUsername(username: string): User | undefined {
    for (const user of users.values()) {
      if (user.username === username) return user;
    }
    return undefined;
  },

  getUserById(id: string): User | undefined {
    return users.get(id);
  },

  createUser(username: string): User {
    const user: User = { id: crypto.randomUUID(), username, createdAt: Date.now() };
    users.set(user.id, user);
    return user;
  },

  saveCredential(credential: StoredCredential): void {
    credentialsById.set(credential.credentialId, credential);
    const list = credentialsByUserId.get(credential.userId) ?? [];
    list.push(credential);
    credentialsByUserId.set(credential.userId, list);
  },

  getCredentialById(id: string): StoredCredential | undefined {
    return credentialsById.get(id);
  },

  getCredentialsByUserId(userId: string): StoredCredential[] {
    return credentialsByUserId.get(userId) ?? [];
  },

  updateCredentialCounter(credentialId: string, newCounter: number): void {
    const cred = credentialsById.get(credentialId);
    if (!cred) return;
    cred.counter = newCounter;
  },

  saveSubmission(submission: FlowSubmission): void {
    submissions.set(submission.id, submission);
  },
};
