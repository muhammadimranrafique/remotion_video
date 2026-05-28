import React, { createContext, useContext } from 'react';

export type PromoProps = {
  productName: string;
  tagline: string;
  ctaUrl: string;
};

const defaultProps: PromoProps = {
  productName: 'TaskPilot',
  tagline: "AI that runs your day, so you don't have to.",
  ctaUrl: 'https://taskpilot.app',
};

const PromoPropsContext = createContext<PromoProps>(defaultProps);

export const PromoPropsProvider: React.FC<{
  value: PromoProps;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <PromoPropsContext.Provider value={value}>
    {children}
  </PromoPropsContext.Provider>
);

export function usePromoProps(): PromoProps {
  return useContext(PromoPropsContext);
}
