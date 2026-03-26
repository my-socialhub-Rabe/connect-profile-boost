

## Facebook-Style Signup & Login System

### Overview
Replace the current auth page with a polished, Facebook-inspired signup/login experience. Add date of birth and gender fields, keep phone/email tabs, and store extra profile data.

### Database Changes
Add `date_of_birth` (date, nullable) and `gender` (text, nullable) columns to the `profiles` table. Update the `handle_new_user` trigger to also populate these from `raw_user_meta_data`.

**Migration SQL:**
```sql
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS date_of_birth date,
  ADD COLUMN IF NOT EXISTS gender text;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, avatar_url, preferred_language, date_of_birth, gender)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url',
    COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'fr'),
    (NEW.raw_user_meta_data->>'date_of_birth')::date,
    NEW.raw_user_meta_data->>'gender'
  );
  RETURN NEW;
END;
$$;
```

### AuthPage Redesign (`src/pages/AuthPage.tsx`)

**Login view (default):**
- Single card with email/phone input + password input + "Se connecter" button
- "Mot de passe oublié ?" link
- Divider line
- Green "Créer un compte" button (Facebook style)

**Signup view (modal or separate view):**
- Full name (first + last in one field)
- Email/Phone tab toggle
- Password
- Date of birth (3 selects: day, month, year)
- Gender (radio: Femme, Homme, Personnalisé)
- Preferred language selector
- "S'inscrire" submit button

**Phone flow:** After signup, show OTP verification screen with 6-digit input.
**Email flow:** After signup, show confirmation message to check email.

**Design tokens:**
- Large inputs (py-3.5, text-base, rounded-xl)
- Facebook-blue primary gradient on main CTA
- Green accent for "Create account" button
- Card with shadow-elevated, rounded-2xl
- Mobile-first: max-w-md centered

### useAuth Hook Update (`src/hooks/useAuth.ts`)
- Update `signUp` to accept and pass `date_of_birth`, `gender`, and `preferred_language` in `options.data`

### Files Changed
1. **Migration** — add `date_of_birth`, `gender` columns + update trigger
2. **`src/pages/AuthPage.tsx`** — complete rewrite with Facebook-style UI
3. **`src/hooks/useAuth.ts`** — extend signUp signature with extra metadata

