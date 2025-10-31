import { LoginForm } from "@/components/login-form";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            GPP System
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Sistema de Gerenciamento de Processos e Produtos
          </p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          © 2025 GPP System, LM Projetos e Sistemas. Todos os direitos
          reservados.
        </p>
      </div>
    </div>
  );
}
