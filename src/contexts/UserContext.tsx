/**
 * User Context
 * Manages user profile data across the app
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface UserData {
  name: string;
  email: string;
  phoneNumber: string;
  profilePhotoUri: string | null;
  vehicleType: string | null;
  vehicleNumber: string | null;
  hubId: string | null;
  hubName: string | null;
  // Document data from login flow
  aadharUri: string | null;
  aadharNumber: string | null;
  panUri: string | null;
  panNumber: string | null;
  drivingLicenseUri: string | null;
  drivingLicenseNumber: string | null;
}

interface UserContextType {
  userData: UserData;
  updateUserData: (data: Partial<UserData>) => void;
  clearUserData: () => void;
}

const initialUserData: UserData = {
  name: '',
  email: '',
  phoneNumber: '',
  profilePhotoUri: null,
  vehicleType: null,
  vehicleNumber: null,
  hubId: null,
  hubName: null,
  // Document data
  aadharUri: null,
  aadharNumber: null,
  panUri: null,
  panNumber: null,
  drivingLicenseUri: null,
  drivingLicenseNumber: null,
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState<UserData>(initialUserData);

  const updateUserData = (data: Partial<UserData>) => {
    setUserData(prev => ({ ...prev, ...data }));
  };

  const clearUserData = () => {
    setUserData(initialUserData);
  };

  return (
    <UserContext.Provider value={{ userData, updateUserData, clearUserData }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}






