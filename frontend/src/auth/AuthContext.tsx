import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  getMe,
  login as loginRequest,
  logout as logoutRequest,
  signup as signupRequest,
  LoginPayload,
  SignupPayload,
  User
} from "../api/authClient";

const AUTH_TOKEN_STORAGE_KEY = "soham.authToken";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signup: (payload: SignupPayload) => Promise<User>;
  login: (payload: LoginPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredToken() {
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

function storeToken(token: string) {
  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
}

function clearStoredToken() {
  window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readStoredToken());
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(token));

  const applySession = useCallback((nextToken: string, nextUser: User) => {
    storeToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = readStoredToken();
    if (!activeToken) {
      clearSession();
      setIsLoading(false);
      return null;
    }

    setIsLoading(true);
    try {
      const currentUser = await getMe(activeToken);
      setToken(activeToken);
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      clearSession();
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const signup = useCallback(
    async (payload: SignupPayload) => {
      const response = await signupRequest(payload);
      applySession(response.access_token, response.user);
      return response.user;
    },
    [applySession]
  );

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await loginRequest(payload);
      applySession(response.access_token, response.user);
      return response.user;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    const activeToken = token;
    clearSession();
    window.sessionStorage.clear();

    try {
      await logoutRequest(activeToken);
    } catch (error) {
      // JWT logout is client-side for v1, so a failed server acknowledgement
      // should not keep the local session alive.
    }
  }, [clearSession, token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      signup,
      login,
      logout,
      refreshUser
    }),
    [isLoading, login, logout, refreshUser, signup, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
