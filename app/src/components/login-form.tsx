"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Checkbox } from "./ui/checkbox";
import { api } from "@/lib/api";

const loginSchema = z.object({
  login: z.string().min(1, "Login é obrigatório"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login: doLogin, clearError, error } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      login: "",
      password: "",
      rememberMe: false,
    },
  });

  const rememberMe = watch("rememberMe");

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      await doLogin(data.login, data.password, data.rememberMe);
      router.push("/dashboard");
    } catch (error) {
      // O erro já é tratado no hook useAuth com toast
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">
          Acesso ao Sistema
        </CardTitle>
        <CardDescription className="text-center">
          Entre com suas credenciais para acessar o GPP
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="text-xs text-gray-500">API base: { (api.defaults?.baseURL as string) || 'n/a' }</div>
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="login">Login ou Email</Label>
            <Input
              id="login"
              type="text"
              placeholder="Digite seu login ou email"
              {...register("login")}
              className={errors.login ? "border-red-500" : ""}
              onChange={(e) => {
                clearError();
                register("login").onChange(e);
              }}
            />
            {errors.login && (
              <p className="text-sm text-red-500">{errors.login.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Digite sua senha"
                {...register("password")}
                className={errors.password ? "border-red-500" : ""}
                onChange={(e) => {
                  clearError();
                  register("password").onChange(e);
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
            <span>Login rápido:</span>
            <div className="flex gap-3">
              <button
                type="button"
                className="text-blue-600 hover:text-blue-800 underline"
                onClick={() => {
                  clearError();
                  setValue("login", "admin");
                  setValue("password", "admin123");
                }}
              >
                Administrador
              </button>
              <button
                type="button"
                className="text-blue-600 hover:text-blue-800 underline"
                onClick={() => {
                  clearError();
                  setValue("login", "operador");
                  setValue("password", "operador123");
                }}
              >
                Operador
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2 mb-3">
            <Checkbox
              id="rememberMe"
              checked={rememberMe}
              onCheckedChange={(checked) =>
                setValue("rememberMe", checked as boolean)
              }
            />
            <Label
              htmlFor="rememberMe"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Lembrar-me neste dispositivo
            </Label>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Entrando...
              </>
            ) : (
              "Entrar"
            )}
          </Button>

          <a
            href="#"
            className="text-sm text-blue-600 hover:text-blue-800 text-center"
            onClick={(e) => {
              e.preventDefault();
              // Implementar recuperação de senha
            }}
          >
            Esqueci minha senha
          </a>
        </CardFooter>
      </form>
    </Card>
  );
}
