const API_URL = "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

function setToken(token: string): void {
  localStorage.setItem("token", token);
}

function clearToken(): void {
  localStorage.removeItem("token");
}

async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearToken();
    window.location.href = "/auth";
  }

  return response;
}

export const auth = {
  register: async (data: {
    email: string;
    password: string;
    name: string;
    gender?: string;
    age: number;
    city: string;
    country: string;
    bio?: string;
    religiosity: string;
    intent: string;
    occupation?: string;
    education?: string;
    height?: number;
    livingAlone?: boolean;
    aboutMe?: string;
    idealPartner?: string;
    hasChildren?: boolean;
    wantsChildren?: string;
    smoking?: string;
  }) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Registration failed");
    setToken(result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    return result;
  },

  login: async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Login failed");
    setToken(result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    return result;
  },

  logout: () => {
    clearToken();
    localStorage.removeItem("user");
    window.location.href = "/";
  },

  isLoggedIn: () => !!getToken(),
  
  getUser: () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },
};

export const profile = {
  get: async () => {
    const res = await fetchWithAuth("/profile");
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },

  update: async (data: Partial<{
    name: string;
    gender: string;
    age: number;
    city: string;
    country: string;
    bio: string;
    profileImage: string;
    profileImages: string[];
    religiosity: string;
    intent: string;
    occupation: string;
    education: string;
    height: number;
    livingAlone: boolean;
    aboutMe: string;
    idealPartner: string;
    hasChildren: boolean;
    wantsChildren: string;
    smoking: string;
    quizAnswers: string;
    quizCompleted: boolean;
  }>) => {
    const res = await fetchWithAuth("/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    localStorage.setItem("user", JSON.stringify(result));
    return result;
  },
};

export const discover = {
  getUsers: async (filters?: {
    country?: string;
    religiosity?: string;
    minAge?: number;
    maxAge?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.country) params.set("country", filters.country);
    if (filters?.religiosity) params.set("religiosity", filters.religiosity);
    if (filters?.minAge) params.set("minAge", filters.minAge.toString());
    if (filters?.maxAge) params.set("maxAge", filters.maxAge.toString());
    
    const res = await fetchWithAuth(`/discover?${params.toString()}`);
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },

  like: async (toUserId: string) => {
    const res = await fetchWithAuth("/likes", {
      method: "POST",
      body: JSON.stringify({ toUserId }),
    });
    const result = await res.json();
    if (!res.ok) {
      const errorMsg = result.code ? `${result.code}: ${result.error}` : result.error;
      throw new Error(errorMsg);
    }
    return result;
  },
};

export const matches = {
  getAll: async () => {
    const res = await fetchWithAuth("/matches");
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },

  getMessages: async (matchId: string) => {
    const res = await fetchWithAuth(`/matches/${matchId}/messages`);
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },

  sendMessage: async (matchId: string, content: string, messageType: string = 'text') => {
    const res = await fetchWithAuth(`/matches/${matchId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content, messageType }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },
};

export const blocks = {
  block: async (blockedId: string, reason?: string) => {
    const res = await fetchWithAuth("/blocks", {
      method: "POST",
      body: JSON.stringify({ blockedId, reason }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },
};

export const reports = {
  create: async (reportedId: string, reason: string, description?: string) => {
    const res = await fetchWithAuth("/reports", {
      method: "POST",
      body: JSON.stringify({ reportedId, reason, description }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },
};

export const premium = {
  getSwipeStatus: async () => {
    const res = await fetchWithAuth("/swipes/status");
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },

  getLikesReceived: async () => {
    const res = await fetchWithAuth("/likes/received");
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },

  getSubscription: async () => {
    const res = await fetchWithAuth("/stripe/subscription");
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },

  checkout: async (priceId: string) => {
    const res = await fetchWithAuth("/stripe/checkout", {
      method: "POST",
      body: JSON.stringify({ priceId }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    return result;
  },
};
