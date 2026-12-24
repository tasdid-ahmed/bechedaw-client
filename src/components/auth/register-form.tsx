"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, LoaderCircle, ShoppingBag, Store } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { authClient, signUp, unreachable } from "@/lib/auth-client";
import { PASSWORD_MESSAGE, PASSWORD_REGEX } from "@/lib/constants";
import { uploadImage, validateImageFile } from "@/lib/upload";
import { UserAvatar } from "@/components/layout/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name is too long"),
    email: z.email("Enter a valid email address"),
    password: z.string().regex(PASSWORD_REGEX, PASSWORD_MESSAGE),
    role: z.enum(["user", "seller"]),
    businessName: z.string().trim().max(80, "Business name is too long").optional(),
    businessDescription: z.string().trim().max(500, "Description must be 500 characters or fewer").optional(),
  })
  .superRefine((values, ctx) => {
    if (values.role !== "seller") return;
    if (!values.businessName || values.businessName.length < 2) {
      ctx.addIssue({ code: "custom", path: ["businessName"], message: "Business name must be at least 2 characters" });
    }
    if (!values.businessDescription || values.businessDescription.length < 10) {
      ctx.addIssue({ code: "custom", path: ["businessDescription"], message: "Description must be at least 10 characters" });
    }
  });
type FormValues = z.infer<typeof schema>;

const roleOptions = [
  { value: "user", label: "I want to Buy", hint: "Browse, buy and review", icon: ShoppingBag },
  { value: "seller", label: "I want to Sell", hint: "List items after admin approval", icon: Store },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: searchParams.get("role") === "seller" ? "seller" : "user",
      businessName: "",
      businessDescription: "",
    },
  });
  const [role, name] = useWatch({ control, name: ["role", "name"] });

  function handleAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const problem = validateImageFile(selected);
    if (problem) {
      setFileError(problem);
      setFile(null);
      setPreview(null);
      return;
    }
    setFileError(null);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  function handleDocument(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const problem = validateImageFile(selected);
    if (problem) {
      setDocError(problem);
      setDocFile(null);
      return;
    }
    setDocError(null);
    setDocFile(selected);
  }

  async function onSubmit(values: FormValues) {
    if (values.role === "seller" && !docFile) {
      setDocError("Please upload your NID or a business document");
      return;
    }

    const { error } = await signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
    }).catch(() => unreachable);
    if (error) {
      toast.error(error.message ?? "Registration failed. Please try again.");
      return;
    }

    // The user is signed in now, so uploads and the seller application can use the API.
    if (file) {
      try {
        const url = await uploadImage(file);
        await authClient.updateUser({ image: url });
      } catch {
        toast.warning("Account created, but the profile image could not be uploaded. Add it later in Profile Settings.");
      }
    }

    let applied = true;
    if (values.role === "seller" && docFile) {
      try {
        const nidOrDocument = await uploadImage(docFile);
        await apiFetch("/seller-applications", {
          method: "POST",
          body: JSON.stringify({
            businessName: values.businessName,
            businessDescription: values.businessDescription,
            nidOrDocument,
          }),
        });
      } catch {
        applied = false;
        toast.warning("Account created, but your seller application could not be submitted. Complete it from your dashboard.");
      }
    }

    if (applied) {
      toast.success(
        values.role === "seller"
          ? "Account created. Your seller application is pending admin approval."
          : "Welcome to Bechedaw.com!",
      );
    }
    router.push(values.role === "seller" ? "/dashboard/seller" : "/dashboard/user");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Create your account</h1>
      <p className="mt-2 text-muted-foreground">Join the community marketplace in a minute.</p>

      {/* method="post": a submit before hydration must never put the password in the URL. */}
      <form method="post" onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
          {roleOptions.map(({ value, label, hint, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={role === value}
              onClick={() => setValue("role", value, { shouldValidate: true })}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors",
                role === value ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40",
              )}
            >
              <Icon className={cn("mb-2 size-5", role === value ? "text-accent" : "text-muted-foreground")} />
              <span className="block text-sm font-semibold">{label}</span>
              <span className={cn("block text-xs", role === value ? "text-white/70" : "text-muted-foreground")}>{hint}</span>
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" placeholder="Your full name" {...register("name")} />
          {errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />
          {errors.email ? <p className="text-sm text-destructive">{errors.email.message}</p> : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">At least 6 characters with an uppercase and a lowercase letter.</p>
          {errors.password ? <p className="text-sm text-destructive">{errors.password.message}</p> : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="image">Profile image (optional)</Label>
          <div className="flex items-center gap-4">
            <UserAvatar name={name || "User"} image={preview} className="size-14" />
            <Input id="image" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatar} />
          </div>
          {fileError ? <p className="text-sm text-destructive">{fileError}</p> : null}
        </div>

        {role === "seller" ? (
          <div className="space-y-5 rounded-xl border bg-card p-4">
            <div>
              <p className="font-semibold">Seller details</p>
              <p className="text-xs text-muted-foreground">An admin reviews these before you can create listings.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="businessName">Business name</Label>
              <Input id="businessName" placeholder="e.g. Rahim's Second-Hand Store" {...register("businessName")} />
              {errors.businessName ? <p className="text-sm text-destructive">{errors.businessName.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="businessDescription">Business description</Label>
              <Textarea
                id="businessDescription"
                rows={3}
                placeholder="What do you plan to sell, and where are you based?"
                {...register("businessDescription")}
              />
              {errors.businessDescription ? (
                <p className="text-sm text-destructive">{errors.businessDescription.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="document">NID or business document</Label>
              <Input id="document" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleDocument} />
              {docFile ? <p className="text-xs text-muted-foreground">Selected: {docFile.name}</p> : null}
              {docError ? <p className="text-sm text-destructive">{docError}</p> : null}
            </div>
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-foreground underline-offset-4 hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}