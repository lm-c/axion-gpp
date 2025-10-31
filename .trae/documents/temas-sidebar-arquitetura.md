# Arquitetura Técnica - Temas e Sidebar Menu

## 1. Arquitetura Geral

### 1.1 Estrutura de Componentes

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout com providers
│   ├── dashboard/
│   │   └── page.tsx           # Dashboard com novo layout
│   └── globals.css            # CSS variables para temas
├── components/
│   ├── layout/
│   │   ├── Header.tsx         # Header com theme toggle
│   │   ├── SidebarMenu.tsx    # Menu lateral principal
│   │   └── LayoutWrapper.tsx  # Wrapper para layout responsivo
│   ├── ui/
│   │   ├── ThemeToggle.tsx    # Botão de alternância de tema
│   │   ├── MenuItem.tsx       # Item individual do menu
│   │   └── MobileMenu.tsx     # Menu mobile overlay
│   └── providers/
│       ├── ThemeProvider.tsx   # Context API para tema
│       └── MenuProvider.tsx    # Context API para menu state
├── hooks/
│   ├── useTheme.ts            # Hook personalizado para tema
│   └── useMenu.ts             # Hook personalizado para menu
├── lib/
│   ├── theme.ts               # Configurações e funções de tema
│   └── menu.ts                # Configurações e dados do menu
└── types/
    ├── theme.ts               # TypeScript types para tema
    └── menu.ts                # TypeScript types para menu
```

### 1.2 Fluxo de Dados

```mermaid
graph TD
    A[User Interaction] --> B[Theme/Menu Context]
    B --> C[State Management]
    C --> D[Local Storage]
    C --> E[CSS Variables]
    C --> F[Component Re-render]
    
    G[System Theme] --> H[Media Query]
    H --> B
    
    I[User Permissions] --> J[Backend API]
    J --> K[Menu Filtering]
    K --> B
```

## 2. Tecnologias e Dependências

### 2.1 Frontend Stack

* **Framework**: Next.js 15 com App Router

* **Styling**: Tailwind CSS + CSS Variables

* **State Management**: React Context API + useReducer

* **Icons**: Lucide React ou Heroicons

* **Animações**: Framer Motion ou CSS Transitions

* **TypeScript**: Tipagem forte para todos os componentes

### 2.2 Dependências Necessárias

```json
{
  "dependencies": {
    "lucide-react": "^0.294.0",
    "framer-motion": "^10.16.16",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0"
  }
}
```

## 3. Implementação do Sistema de Temas

### 3.1 Theme Provider Architecture

```typescript
// types/theme.ts
export interface ThemeConfig {
  mode: 'light' | 'dark' | 'system';
  colors: {
    primary: string;
    background: string;
    text: string;
    border: string;
    hover: string;
  };
}

// providers/ThemeProvider.tsx
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, dispatch] = useReducer(themeReducer, initialTheme);
  
  useEffect(() => {
    // Detect system theme
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (theme.mode === 'system') {
        dispatch({ type: 'SET_SYSTEM_THEME', payload: e.matches ? 'dark' : 'light' });
      }
    };
    
    // Apply CSS variables
    applyThemeColors(theme);
    
    // Persist to localStorage
    localStorage.setItem('gpp-theme', JSON.stringify(theme));
  }, [theme]);
  
  return (
    <ThemeContext.Provider value={{ theme, dispatch }}>
      {children}
    </ThemeContext.Provider>
  );
};
```

### 3.2 CSS Variables Implementation

```css
/* globals.css */
:root {
  /* Light Theme */
  --color-primary: #2563eb;
  --color-background: #ffffff;
  --color-surface: #f8fafc;
  --color-text-primary: #1e293b;
  --color-text-secondary: #64748b;
  --color-border: #e2e8f0;
  --color-hover: #f1f5f9;
  
  /* Status Colors */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;
}

[data-theme="dark"] {
  --color-primary: #3b82f6;
  --color-background: #0f172a;
  --color-surface: #1e293b;
  --color-text-primary: #f8fafc;
  --color-text-secondary: #cbd5e1;
  --color-border: #334155;
  --color-hover: #334155;
  
  /* Adjusted status colors for dark theme */
  --color-success: #34d399;
  --color-warning: #fbbf24;
  --color-error: #f87171;
  --color-info: #60a5fa;
}
```

## 4. Implementação do Sidebar Menu

### 4.1 Menu Data Structure

```typescript
// lib/menu.ts
export interface MenuItem {
  id: string;
  label: string;
  icon: Icon;
  path: string;
  requiredPermission?: string;
  submenu?: MenuItem[];
  badge?: {
    count: number;
    type: 'info' | 'warning' | 'error';
  };
}

export const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/dashboard'
  },
  {
    id: 'cadastros',
    label: 'Cadastros',
    icon: FileText,
    path: '/cadastros',
    submenu: [
      {
        id: 'operacoes',
        label: 'Operações',
        icon: Settings,
        path: '/cadastros/operacoes'
      },
      {
        id: 'maquinas',
        label: 'Máquinas',
        icon: Wrench,
        path: '/cadastros/maquinas'
      },
      {
        id: 'itens',
        label: 'Itens',
        icon: Package,
        path: '/cadastros/itens'
      }
    ]
  },
  // ... more items
];
```

### 4.2 Menu Provider Implementation

```typescript
// providers/MenuProvider.tsx
interface MenuState {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  expandedItems: string[];
  activeItem: string;
}

export const MenuProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(menuReducer, initialState);
  const pathname = usePathname();
  
  useEffect(() => {
    // Set active item based on current path
    const activeMenu = findActiveMenuItem(menuItems, pathname);
    if (activeMenu) {
      dispatch({ type: 'SET_ACTIVE_ITEM', payload: activeMenu.id });
    }
  }, [pathname]);
  
  return (
    <MenuContext.Provider value={{ state, dispatch }}>
      {children}
    </MenuContext.Provider>
  );
};
```

## 5. Component Architecture

### 5.1 Layout Wrapper

```typescript
// components/layout/LayoutWrapper.tsx
export const LayoutWrapper: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { state } = useMenu();
  
  return (
    <div className="flex h-screen bg-background">
      <SidebarMenu />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
      </div>
      {state.isMobileOpen && <MobileMenuOverlay />}
    </div>
  );
};
```

### 5.2 Responsive Behavior

```typescript
// components/ui/MobileMenu.tsx
export const MobileMenu: React.FC = () => {
  const { state, dispatch } = useMenu();
  
  return (
    <div className={cn(
      "fixed inset-0 z-50 lg:hidden",
      state.isMobileOpen ? "block" : "hidden"
    )}>
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={() => dispatch({ type: 'TOGGLE_MOBILE_MENU' })}
      />
      <div className="absolute left-0 top-0 h-full w-64 bg-surface shadow-lg">
        <SidebarMenuContent />
      </div>
    </div>
  );
};
```

## 6. Performance Optimization

### 6.1 Code Splitting

```typescript
// Lazy load heavy components
const SidebarMenu = dynamic(() => import('@/components/layout/SidebarMenu'), {
  loading: () => <SidebarMenuSkeleton />,
  ssr: false
});
```

### 6.2 Memoization

```typescript
// Memoize expensive calculations
const filteredMenuItems = useMemo(() => {
  return filterMenuByPermissions(menuItems, userPermissions);
}, [userPermissions]);
```

## 7. Testing Strategy

### 7.1 Unit Tests

* Theme context behavior

* Menu state management

* Component rendering

* Accessibility features

### 7.2 Integration Tests

* Theme persistence across sessions

* Menu navigation flow

* Mobile responsiveness

* Cross-browser compatibility

### 7.3 E2E Tests

* Complete user journey

* Theme switching workflow

* Menu interaction patterns

* Performance metrics

## 8. Deployment Considerations

### 8.1 Build Optimization

```typescript
// next.config.js
module.exports = {
  experimental: {
    optimizeCss: true,
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};
```

### 8.2 Environment Variables

```env
# .env.local
NEXT_PUBLIC_APP_NAME=GPP Axion
NEXT_PUBLIC_PRIMARY_COLOR=#2563eb
NEXT_PUBLIC_ENABLE_THEME_TOGGLE=true
```

## 9. Manutenção e Escalabilidade

### 9.1 Guidelines para Novos Componentes

1. Sempre usar CSS variables para cores
2. Implementar suporte a temas em novos componentes
3. Seguir padrões de acessibilidade WCAG 2.1
4. Manter consistência visual com design system

### 9.2 Extensibilidade

* Sistema modular para adicionar novos temas

* Configuração de menu via API

* Suporte a temas customizados por empresa

* Plugins para novos módulos

