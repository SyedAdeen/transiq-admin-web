export const APP_ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  drivers: "/drivers",
  newDriver: "/drivers/new",
  driverDetails: (id: string) => `/drivers/${id}/details`,
  vehicles: "/vehicles",
  newVehicle: "/vehicles/new",
  bilty: "/bilty",
  newBilty: "/bilty/new",
  termsAndConditions: "/terms-and-conditions",
} as const;
