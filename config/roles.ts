const ROLES_LIST = {
  ADMIN: "5150",
  EDITOR: "1984",
  USER: "2001",
};

export type Role = keyof typeof ROLES_LIST;

export { ROLES_LIST };
