import { useState, useMemo } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Warehouse, Users, Truck,
  BarChart3, Settings, LogOut, AlertTriangle, TrendingUp, DollarSign,
  Search, Plus, Edit2, Trash2, Printer, X, ChevronDown, Eye, EyeOff,
  CheckCircle, Bell, ArrowUpRight, ArrowDownRight, Menu, UserCheck,
  FileText, RefreshCw, Shield
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Role = "admin" | "cashier" | "manager";
type Module =
  | "dashboard" | "products" | "sales" | "inventory"
  | "customers" | "suppliers" | "reports" | "users";

interface User { id: string; name: string; username: string; password: string; role: Role; active: boolean; }
interface Product { id: string; name: string; category: string; price: number; quantity: number; minStock: number; supplier: string; }
interface Customer { id: string; name: string; phone: string; totalPurchases: number; lastVisit: string; }
interface Supplier { id: string; name: string; phone: string; products: string; address: string; }
interface Transaction { id: string; date: string; time: string; customer: string; items: { productId: string; name: string; qty: number; price: number }[]; total: number; paid: number; cashier: string; }
interface CartItem { productId: string; name: string; price: number; qty: number; }

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_USERS: User[] = [
  { id: "u1", name: "Amadou Diallo", username: "admin", password: "admin123", role: "admin", active: true },
  { id: "u2", name: "Fatima Koné", username: "cashier1", password: "cash123", role: "cashier", active: true },
  { id: "u3", name: "Ibrahim Touré", username: "manager", password: "mgr123", role: "manager", active: true },
];

const SEED_PRODUCTS: Product[] = [
  { id: "P001", name: "Riz Parfumé 25kg", category: "Alimentaire", price: 22500, quantity: 45, minStock: 10, supplier: "S001" },
  { id: "P002", name: "Huile Végétale 5L", category: "Alimentaire", price: 8500, quantity: 8, minStock: 15, supplier: "S001" },
  { id: "P003", name: "Sucre 50kg", category: "Alimentaire", price: 35000, quantity: 30, minStock: 10, supplier: "S002" },
  { id: "P004", name: "Lait Concentré 48u", category: "Laitier", price: 19200, quantity: 4, minStock: 10, supplier: "S002" },
  { id: "P005", name: "Savon de Marseille", category: "Hygiène", price: 3500, quantity: 120, minStock: 20, supplier: "S003" },
  { id: "P006", name: "Farine de Blé 50kg", category: "Alimentaire", price: 29000, quantity: 18, minStock: 8, supplier: "S001" },
  { id: "P007", name: "Café Touba 500g", category: "Boissons", price: 4200, quantity: 60, minStock: 15, supplier: "S003" },
  { id: "P008", name: "Eau Minérale 1.5L", category: "Boissons", price: 600, quantity: 200, minStock: 50, supplier: "S002" },
];

const SEED_CUSTOMERS: Customer[] = [
  { id: "C001", name: "Mariama Baldé", phone: "+224 620 123 456", totalPurchases: 285000, lastVisit: "2024-01-18" },
  { id: "C002", name: "Ousmane Sarr", phone: "+224 621 234 567", totalPurchases: 142500, lastVisit: "2024-01-17" },
  { id: "C003", name: "Aïssatou Camara", phone: "+224 622 345 678", totalPurchases: 98000, lastVisit: "2024-01-15" },
  { id: "C004", name: "Mamadou Bah", phone: "+224 623 456 789", totalPurchases: 430000, lastVisit: "2024-01-18" },
];

const SEED_SUPPLIERS: Supplier[] = [
  { id: "S001", name: "Grands Moulins de Dakar", phone: "+221 33 123 4567", products: "Riz, Farine, Céréales", address: "Dakar, Sénégal" },
  { id: "S002", name: "SOGUIPAH", phone: "+224 30 456 7890", products: "Huile, Sucre, Lait", address: "Conakry, Guinée" },
  { id: "S003", name: "CFAO Distribution", phone: "+225 27 123 4567", products: "Hygiène, Café, Divers", address: "Abidjan, Côte d'Ivoire" },
];

const SEED_TRANSACTIONS: Transaction[] = [
  { id: "T001", date: "2024-01-18", time: "09:14", customer: "Mariama Baldé", items: [{ productId: "P001", name: "Riz Parfumé 25kg", qty: 2, price: 22500 }, { productId: "P005", name: "Savon de Marseille", qty: 3, price: 3500 }], total: 55500, paid: 60000, cashier: "Fatima Koné" },
  { id: "T002", date: "2024-01-18", time: "10:32", customer: "Ousmane Sarr", items: [{ productId: "P003", name: "Sucre 50kg", qty: 1, price: 35000 }], total: 35000, paid: 35000, cashier: "Fatima Koné" },
  { id: "T003", date: "2024-01-18", time: "11:05", customer: "Client comptant", items: [{ productId: "P007", name: "Café Touba 500g", qty: 5, price: 4200 }, { productId: "P008", name: "Eau Minérale 1.5L", qty: 12, price: 600 }], total: 28200, paid: 30000, cashier: "Fatima Koné" },
  { id: "T004", date: "2024-01-17", time: "14:20", customer: "Mamadou Bah", items: [{ productId: "P002", name: "Huile Végétale 5L", qty: 3, price: 8500 }], total: 25500, paid: 25500, cashier: "Fatima Koné" },
  { id: "T005", date: "2024-01-17", time: "16:45", customer: "Aïssatou Camara", items: [{ productId: "P006", name: "Farine de Blé 50kg", qty: 1, price: 29000 }], total: 29000, paid: 30000, cashier: "Fatima Koné" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "decimal" }).format(n) + " FCFA";

const today = () => new Date().toISOString().split("T")[0];

// ─── Components ───────────────────────────────────────────────────────────────

function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "success" | "warning" | "danger" | "info" }) {
  const cls = {
    default: "bg-muted text-muted-foreground",
    success: "bg-green-100 text-green-800",
    warning: "bg-amber-100 text-amber-800",
    danger: "bg-red-100 text-red-700",
    info: "bg-blue-100 text-blue-700",
  }[variant];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium font-mono ${cls}`}>{children}</span>;
}

function Stat({ label, value, icon: Icon, trend, color = "green" }: {
  label: string; value: string; icon: any; trend?: { value: string; up: boolean }; color?: string;
}) {
  const iconBg = color === "green" ? "bg-green-100 text-green-700" : color === "blue" ? "bg-blue-100 text-blue-700" : color === "amber" ? "bg-amber-100 text-amber-700" : "bg-purple-100 text-purple-700";
  return (
    <div className="bg-card border border-border rounded-lg p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className={`w-8 h-8 rounded-md flex items-center justify-center ${iconBg}`}>
          <Icon size={15} />
        </div>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-xl font-semibold font-mono text-foreground">{value}</span>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-mono ${trend.up ? "text-green-600" : "text-red-500"}`}>
            {trend.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {trend.value}
          </span>
        )}
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-card rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X size={16} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</label>
      <input {...props} className="bg-input-background border border-border rounded-md px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/40 transition" />
    </div>
  );
}

function Select({ label, children, ...props }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</label>
      <select {...props} className="bg-input-background border border-border rounded-md px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/40 transition">
        {children}
      </select>
    </div>
  );
}

function Btn({ children, variant = "primary", size = "md", onClick, disabled, className = "" }: {
  children: React.ReactNode; variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md"; onClick?: () => void; disabled?: boolean; className?: string;
}) {
  const base = "inline-flex items-center gap-1.5 font-medium rounded-md transition-all cursor-pointer disabled:opacity-50";
  const sz = size === "sm" ? "px-2.5 py-1 text-xs" : "px-4 py-2 text-sm";
  const v = {
    primary: "bg-primary text-primary-foreground hover:bg-green-700 active:scale-95",
    secondary: "bg-secondary text-secondary-foreground hover:bg-green-100 border border-border",
    danger: "bg-destructive text-destructive-foreground hover:bg-red-700 active:scale-95",
    ghost: "text-muted-foreground hover:text-foreground hover:bg-muted",
  }[variant];
  return <button className={`${base} ${sz} ${v} ${className}`} onClick={onClick} disabled={disabled}>{children}</button>;
}

// ─── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: (user: User) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = () => {
    const user = SEED_USERS.find(u => u.username === username && u.password === password && u.active);
    if (user) { setError(""); onLogin(user); }
    else setError("Identifiants incorrects. Veuillez réessayer.");
  };

  return (
    <div className="min-h-screen bg-[#0a1f12] flex">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 30% 50%, #16a34a 0%, transparent 60%)" }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
              <DollarSign size={20} className="text-white" />
            </div>
            <div>
              <div className="text-white font-semibold text-lg leading-none">GestioPro</div>
              <div className="text-green-400 text-xs font-mono">Système de Gestion</div>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Gérez votre<br /><span className="text-green-400">commerce</span><br />intelligemment.
          </h1>
          <p className="text-green-200/60 text-sm leading-relaxed max-w-sm">
            Ventes, stocks, clients, fournisseurs et rapports — tout en Franc CFA, conçu pour les commerçants d'Afrique de l'Ouest.
          </p>
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-3">
          {[
            { label: "Ventes/jour", value: "118 700" },
            { label: "Produits actifs", value: "8" },
            { label: "Clients", value: "4" },
          ].map(s => (
            <div key={s.label} className="bg-white/5 border border-white/10 rounded-lg p-3">
              <div className="text-xs text-green-300/60 mb-1">{s.label}</div>
              <div className="text-white font-mono font-semibold text-sm">{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <DollarSign size={16} className="text-white" />
            </div>
            <span className="text-white font-semibold">GestioPro</span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-white text-xl font-semibold mb-1">Connexion</h2>
            <p className="text-white/40 text-xs mb-6 font-mono">Entrez vos identifiants pour accéder au système</p>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-white/50 uppercase tracking-wider">Nom d'utilisateur</label>
                <input
                  value={username} onChange={e => setUsername(e.target.value)}
                  placeholder="ex: admin"
                  className="bg-white/10 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-green-500/50 focus:bg-white/15 transition"
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-white/50 uppercase tracking-wider">Mot de passe</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-green-500/50 focus:bg-white/15 transition pr-10"
                    onKeyDown={e => e.key === "Enter" && handleLogin()}
                  />
                  <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition">
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              {error && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  <AlertTriangle size={12} className="text-red-400 shrink-0" />
                  <span className="text-red-300 text-xs">{error}</span>
                </div>
              )}
              <button
                onClick={handleLogin}
                className="bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg px-4 py-2.5 text-sm transition-all active:scale-95 mt-1"
              >
                Se connecter
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-white/30 text-xs font-mono mb-2">Comptes de démonstration :</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { role: "Admin", user: "admin", pass: "admin123" },
                  { role: "Caissier", user: "cashier1", pass: "cash123" },
                  { role: "Manager", user: "manager", pass: "mgr123" },
                ].map(d => (
                  <button
                    key={d.role}
                    onClick={() => { setUsername(d.user); setPassword(d.pass); }}
                    className="bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg p-2 transition text-left"
                  >
                    <div className="text-white/70 text-xs font-medium">{d.role}</div>
                    <div className="text-white/30 text-[10px] font-mono">{d.user}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ transactions, products }: { transactions: Transaction[]; products: Product[] }) {
  const todaySales = transactions.filter(t => t.date === "2024-01-18").reduce((s, t) => s + t.total, 0);
  const yesterdaySales = transactions.filter(t => t.date === "2024-01-17").reduce((s, t) => s + t.total, 0);
  const lowStock = products.filter(p => p.quantity <= p.minStock);
  const totalProfit = Math.round(todaySales * 0.22);
  const recent = [...transactions].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5);

  const diff = yesterdaySales > 0 ? (((todaySales - yesterdaySales) / yesterdaySales) * 100).toFixed(1) : "0";
  const diffUp = todaySales >= yesterdaySales;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Tableau de bord</h2>
          <p className="text-xs text-muted-foreground font-mono">Aujourd'hui · {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        <Badge variant="success">Système actif</Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Ventes du jour" value={fmt(todaySales)} icon={DollarSign} trend={{ value: `${diff}%`, up: diffUp }} color="green" />
        <Stat label="Produits actifs" value={String(products.length)} icon={Package} color="blue" />
        <Stat label="Alertes stock" value={String(lowStock.length)} icon={AlertTriangle} color="amber" />
        <Stat label="Bénéfice estimé" value={fmt(totalProfit)} icon={TrendingUp} trend={{ value: "22%", up: true }} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-sm font-semibold">Transactions récentes</span>
            <Badge variant="info">{recent.length} aujourd'hui</Badge>
          </div>
          <div className="divide-y divide-border">
            {recent.map(t => (
              <div key={t.id} className="px-4 py-3 flex items-center justify-between hover:bg-muted/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center text-xs font-mono font-semibold text-primary">{t.id}</div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{t.customer}</div>
                    <div className="text-xs text-muted-foreground font-mono">{t.time} · {t.items.length} article{t.items.length > 1 ? "s" : ""}</div>
                  </div>
                </div>
                <span className="text-sm font-semibold font-mono text-foreground">{fmt(t.total)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-sm font-semibold">Alertes stock bas</span>
            {lowStock.length > 0 && <Badge variant="warning">{lowStock.length} produit{lowStock.length > 1 ? "s" : ""}</Badge>}
          </div>
          <div className="divide-y divide-border">
            {lowStock.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <CheckCircle size={20} className="text-green-500 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">Tous les stocks sont suffisants</p>
              </div>
            ) : lowStock.map(p => (
              <div key={p.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-foreground">{p.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">{p.id} · Min: {p.minStock}</div>
                </div>
                <Badge variant={p.quantity === 0 ? "danger" : "warning"}>{p.quantity} u.</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Products ─────────────────────────────────────────────────────────────────
function Products({ products, setProducts, role }: { products: Product[]; setProducts: (p: Product[]) => void; role: Role }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<null | "add" | "edit">(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ id: "", name: "", category: "", price: "", quantity: "", minStock: "", supplier: "" });

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.id.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm({ id: `P${String(products.length + 1).padStart(3, "0")}`, name: "", category: "", price: "", quantity: "", minStock: "10", supplier: "" });
    setModal("add");
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({ id: p.id, name: p.name, category: p.category, price: String(p.price), quantity: String(p.quantity), minStock: String(p.minStock), supplier: p.supplier });
    setModal("edit");
  };

  const save = () => {
    const prod: Product = { ...form, price: Number(form.price), quantity: Number(form.quantity), minStock: Number(form.minStock) };
    if (modal === "add") setProducts([...products, prod]);
    else setProducts(products.map(p => p.id === editing?.id ? prod : p));
    setModal(null);
  };

  const del = (id: string) => { if (confirm("Supprimer ce produit ?")) setProducts(products.filter(p => p.id !== id)); };

  const canEdit = role === "admin" || role === "manager";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Gestion des produits</h2>
          <p className="text-xs text-muted-foreground font-mono">{products.length} produits enregistrés</p>
        </div>
        {canEdit && <Btn onClick={openAdd}><Plus size={14} />Nouveau produit</Btn>}
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un produit..." className="w-full bg-input-background border border-border rounded-md pl-8 pr-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
          </div>
          <Badge variant="default">{filtered.length} résultats</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                {["ID", "Produit", "Catégorie", "Prix FCFA", "Quantité", "Stock min", "Statut", canEdit ? "Actions" : ""].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(p => {
                const isLow = p.quantity <= p.minStock;
                return (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.id}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-foreground">{fmt(p.price)}</td>
                    <td className="px-4 py-3 font-mono">{p.quantity}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">{p.minStock}</td>
                    <td className="px-4 py-3"><Badge variant={isLow ? "warning" : "success"}>{isLow ? "Stock bas" : "OK"}</Badge></td>
                    {canEdit && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Btn variant="ghost" size="sm" onClick={() => openEdit(p)}><Edit2 size={12} /></Btn>
                          <Btn variant="ghost" size="sm" onClick={() => del(p.id)}><Trash2 size={12} className="text-red-400" /></Btn>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title={modal === "add" ? "Nouveau produit" : "Modifier le produit"} onClose={() => setModal(null)}>
          <div className="grid grid-cols-2 gap-3">
            <Input label="ID Produit" value={form.id} onChange={e => setForm({ ...form, id: e.target.value })} />
            <Input label="Nom du produit" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="col-span-2" />
            <Input label="Catégorie" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
            <Input label="Prix (FCFA)" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            <Input label="Quantité" type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
            <Input label="Stock minimum" type="number" value={form.minStock} onChange={e => setForm({ ...form, minStock: e.target.value })} />
            <Input label="ID Fournisseur" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="secondary" onClick={() => setModal(null)}>Annuler</Btn>
            <Btn onClick={save}><CheckCircle size={14} />Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Sales / Caisse ───────────────────────────────────────────────────────────
function Sales({ products, setProducts, transactions, setTransactions, cashier }: {
  products: Product[]; setProducts: (p: Product[]) => void;
  transactions: Transaction[]; setTransactions: (t: Transaction[]) => void;
  cashier: string;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [customer, setCustomer] = useState("Client comptant");
  const [paid, setPaid] = useState("");
  const [receipt, setReceipt] = useState<Transaction | null>(null);

  const filtered = products.filter(p =>
    p.quantity > 0 && (p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase()))
  );

  const addToCart = (p: Product) => {
    setCart(prev => {
      const ex = prev.find(i => i.productId === p.id);
      if (ex) {
        if (ex.qty >= p.quantity) return prev;
        return prev.map(i => i.productId === p.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { productId: p.id, name: p.name, price: p.price, qty: 1 }];
    });
  };

  const removeItem = (id: string) => setCart(cart.filter(i => i.productId !== id));
  const setQty = (id: string, qty: number) => {
    if (qty <= 0) removeItem(id);
    else setCart(cart.map(i => i.productId === id ? { ...i, qty } : i));
  };

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const change = Number(paid) - total;

  const completeSale = () => {
    if (cart.length === 0 || Number(paid) < total) return;
    const t: Transaction = {
      id: `T${String(transactions.length + 1).padStart(3, "0")}`,
      date: today(), time: new Date().toTimeString().slice(0, 5),
      customer, items: cart.map(i => ({ productId: i.productId, name: i.name, qty: i.qty, price: i.price })),
      total, paid: Number(paid), cashier,
    };
    setTransactions([...transactions, t]);
    setProducts(products.map(p => {
      const item = cart.find(i => i.productId === p.id);
      return item ? { ...p, quantity: p.quantity - item.qty } : p;
    }));
    setReceipt(t);
    setCart([]);
    setPaid("");
    setCustomer("Client comptant");
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <h2 className="text-lg font-semibold">Point de vente</h2>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 flex-1">
        {/* Product picker */}
        <div className="lg:col-span-3 bg-card border border-border rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-border">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un produit..." className="w-full bg-input-background border border-border rounded-md pl-8 pr-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 overflow-y-auto flex-1">
            {filtered.map(p => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                className="bg-muted/40 hover:bg-secondary border border-border hover:border-primary/30 rounded-lg p-3 text-left transition-all active:scale-95 group"
              >
                <div className="text-xs font-mono text-muted-foreground mb-1">{p.id}</div>
                <div className="text-sm font-medium text-foreground leading-tight mb-2">{p.name}</div>
                <div className="flex items-end justify-between">
                  <span className="text-xs font-mono font-semibold text-primary">{fmt(p.price)}</span>
                  <span className={`text-xs font-mono ${p.quantity <= p.minStock ? "text-amber-600" : "text-muted-foreground"}`}>{p.quantity}u</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Cart / Payment */}
        <div className="lg:col-span-2 bg-card border border-border rounded-lg flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-sm font-semibold">Panier</span>
            {cart.length > 0 && <button onClick={() => setCart([])} className="text-xs text-muted-foreground hover:text-destructive transition"><X size={14} /></button>}
          </div>

          {cart.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center px-6">
              <div>
                <ShoppingCart size={24} className="text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">Cliquez sur un produit pour l'ajouter</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {cart.map(item => (
                <div key={item.productId} className="px-4 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{item.name}</div>
                    <div className="text-xs font-mono text-muted-foreground">{fmt(item.price)} × {item.qty}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setQty(item.productId, item.qty - 1)} className="w-5 h-5 rounded border border-border text-xs hover:bg-muted transition">-</button>
                    <span className="w-6 text-center text-xs font-mono">{item.qty}</span>
                    <button onClick={() => setQty(item.productId, item.qty + 1)} className="w-5 h-5 rounded border border-border text-xs hover:bg-muted transition">+</button>
                  </div>
                  <div className="text-sm font-mono font-semibold w-20 text-right">{fmt(item.price * item.qty)}</div>
                  <button onClick={() => removeItem(item.productId)} className="text-muted-foreground hover:text-destructive"><X size={12} /></button>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Input label="Client" value={customer} onChange={e => setCustomer(e.target.value)} />
              <div className="flex items-center justify-between py-1">
                <span className="text-sm font-semibold">Total</span>
                <span className="text-lg font-mono font-bold text-primary">{fmt(total)}</span>
              </div>
              <Input label="Montant reçu (FCFA)" type="number" value={paid} onChange={e => setPaid(e.target.value)} />
              {Number(paid) >= total && total > 0 && (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                  <span className="text-xs text-green-700 font-medium">Monnaie à rendre</span>
                  <span className="text-sm font-mono font-bold text-green-700">{fmt(change)}</span>
                </div>
              )}
            </div>
            <Btn onClick={completeSale} disabled={cart.length === 0 || Number(paid) < total || total === 0} className="w-full justify-center">
              <CheckCircle size={14} />Valider la vente
            </Btn>
          </div>
        </div>
      </div>

      {receipt && (
        <Modal title="Reçu de vente" onClose={() => setReceipt(null)}>
          <div className="bg-muted/30 rounded-lg p-4 font-mono text-xs space-y-1 border border-dashed border-border">
            <div className="text-center font-bold text-base mb-2 font-sans">GestioPro — Reçu</div>
            <div className="flex justify-between"><span>Reçu N°</span><span>{receipt.id}</span></div>
            <div className="flex justify-between"><span>Date</span><span>{receipt.date} {receipt.time}</span></div>
            <div className="flex justify-between"><span>Client</span><span>{receipt.customer}</span></div>
            <div className="flex justify-between"><span>Caissier</span><span>{receipt.cashier}</span></div>
            <div className="border-t border-dashed border-border my-2 pt-2">
              {receipt.items.map((i, idx) => (
                <div key={idx} className="flex justify-between py-0.5">
                  <span className="truncate mr-2">{i.name} × {i.qty}</span>
                  <span>{fmt(i.price * i.qty)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-border pt-2 flex justify-between font-bold"><span>TOTAL</span><span>{fmt(receipt.total)}</span></div>
            <div className="flex justify-between"><span>Payé</span><span>{fmt(receipt.paid)}</span></div>
            <div className="flex justify-between text-green-700"><span>Monnaie</span><span>{fmt(receipt.paid - receipt.total)}</span></div>
            <div className="text-center mt-3 text-muted-foreground">Merci pour votre achat!</div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="secondary" onClick={() => setReceipt(null)}>Fermer</Btn>
            <Btn onClick={() => window.print()}><Printer size={14} />Imprimer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Inventory ────────────────────────────────────────────────────────────────
function Inventory({ products, transactions }: { products: Product[]; transactions: Transaction[] }) {
  const low = products.filter(p => p.quantity <= p.minStock);
  const stockValue = products.reduce((s, p) => s + p.price * p.quantity, 0);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Gestion des stocks</h2>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Valeur totale stock" value={fmt(stockValue)} icon={DollarSign} color="green" />
        <Stat label="Produits en alerte" value={String(low.length)} icon={AlertTriangle} color="amber" />
        <Stat label="Total articles" value={String(products.reduce((s, p) => s + p.quantity, 0))} icon={Package} color="blue" />
      </div>
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border"><span className="text-sm font-semibold">État des stocks</span></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                {["ID", "Produit", "Catégorie", "En stock", "Min requis", "Valeur stock", "Niveau"].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map(p => {
                const pct = Math.min(100, Math.round((p.quantity / Math.max(p.minStock * 3, p.quantity)) * 100));
                const isLow = p.quantity <= p.minStock;
                const isEmpty = p.quantity === 0;
                return (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.id}</td>
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{p.quantity}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">{p.minStock}</td>
                    <td className="px-4 py-3 font-mono">{fmt(p.price * p.quantity)}</td>
                    <td className="px-4 py-3 min-w-[120px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all ${isEmpty ? "bg-red-500" : isLow ? "bg-amber-500" : "bg-green-500"}`} style={{ width: `${pct}%` }} />
                        </div>
                        <Badge variant={isEmpty ? "danger" : isLow ? "warning" : "success"}>
                          {isEmpty ? "Épuisé" : isLow ? "Bas" : "OK"}
                        </Badge>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border"><span className="text-sm font-semibold">Mouvements de stock récents</span></div>
        <div className="divide-y divide-border">
          {transactions.slice(-6).reverse().map(t => (
            <div key={t.id} className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center"><ArrowDownRight size={12} className="text-red-600" /></div>
                <div>
                  <div className="text-sm">Vente {t.id} · {t.items.length} article{t.items.length > 1 ? "s" : ""}</div>
                  <div className="text-xs text-muted-foreground font-mono">{t.date} {t.time}</div>
                </div>
              </div>
              <Badge variant="danger">-{t.items.reduce((s, i) => s + i.qty, 0)} unités</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Customers ────────────────────────────────────────────────────────────────
function Customers({ customers, setCustomers, transactions }: { customers: Customer[]; setCustomers: (c: Customer[]) => void; transactions: Transaction[] }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);

  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));

  const save = () => {
    setCustomers([...customers, { id: `C${String(customers.length + 1).padStart(3, "0")}`, name: form.name, phone: form.phone, totalPurchases: 0, lastVisit: today() }]);
    setModal(false);
    setForm({ name: "", phone: "" });
  };

  const history = selected ? transactions.filter(t => t.customer === selected.name) : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Clients</h2>
        <Btn onClick={() => setModal(true)}><Plus size={14} />Nouveau client</Btn>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un client..." className="w-full bg-input-background border border-border rounded-md pl-8 pr-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
            </div>
          </div>
          <div className="divide-y divide-border">
            {filtered.map(c => (
              <div key={c.id} onClick={() => setSelected(c)} className={`px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-muted/40 transition-colors ${selected?.id === c.id ? "bg-secondary/50" : ""}`}>
                <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center text-sm font-semibold text-primary">{c.name[0]}</div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{c.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">{c.phone}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-semibold">{fmt(c.totalPurchases)}</div>
                  <div className="text-xs text-muted-foreground">{c.lastVisit}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2 bg-card border border-border rounded-lg overflow-hidden">
          {selected ? (
            <>
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <span className="text-sm font-semibold">Historique achats</span>
                <button onClick={() => setSelected(null)}><X size={14} className="text-muted-foreground" /></button>
              </div>
              <div className="px-4 py-3 border-b border-border bg-muted/30">
                <div className="font-semibold">{selected.name}</div>
                <div className="text-xs font-mono text-muted-foreground">{selected.phone}</div>
                <div className="text-xs font-mono text-primary font-semibold mt-1">Total: {fmt(selected.totalPurchases)}</div>
              </div>
              <div className="divide-y divide-border">
                {history.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">Aucun achat enregistré</div>
                ) : history.map(t => (
                  <div key={t.id} className="px-4 py-3">
                    <div className="flex justify-between text-sm"><span className="font-mono">{t.id}</span><span className="font-mono font-semibold">{fmt(t.total)}</span></div>
                    <div className="text-xs text-muted-foreground font-mono">{t.date} {t.time}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{t.items.map(i => `${i.name} ×${i.qty}`).join(", ")}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-40 text-center px-6">
              <div>
                <UserCheck size={20} className="text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">Sélectionnez un client pour voir son historique</p>
              </div>
            </div>
          )}
        </div>
      </div>
      {modal && (
        <Modal title="Nouveau client" onClose={() => setModal(false)}>
          <div className="flex flex-col gap-3">
            <Input label="Nom complet" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input label="Téléphone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="secondary" onClick={() => setModal(false)}>Annuler</Btn>
            <Btn onClick={save} disabled={!form.name}><CheckCircle size={14} />Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Suppliers ────────────────────────────────────────────────────────────────
function Suppliers({ suppliers, setSuppliers }: { suppliers: Supplier[]; setSuppliers: (s: Supplier[]) => void }) {
  const [modal, setModal] = useState<null | "add" | "edit">(null);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", products: "", address: "" });

  const openAdd = () => { setForm({ name: "", phone: "", products: "", address: "" }); setModal("add"); };
  const openEdit = (s: Supplier) => { setEditing(s); setForm({ name: s.name, phone: s.phone, products: s.products, address: s.address }); setModal("edit"); };

  const save = () => {
    const s: Supplier = { ...form, id: editing?.id || `S${String(suppliers.length + 1).padStart(3, "0")}` };
    if (modal === "add") setSuppliers([...suppliers, s]);
    else setSuppliers(suppliers.map(x => x.id === editing?.id ? s : x));
    setModal(null);
  };

  const del = (id: string) => { if (confirm("Supprimer ce fournisseur ?")) setSuppliers(suppliers.filter(s => s.id !== id)); };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Fournisseurs</h2>
        <Btn onClick={openAdd}><Plus size={14} />Nouveau fournisseur</Btn>
      </div>
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              {["ID", "Nom", "Téléphone", "Produits fournis", "Adresse", "Actions"].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {suppliers.map(s => (
              <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{s.id}</td>
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3 font-mono text-sm">{s.phone}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.products}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.address}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Btn variant="ghost" size="sm" onClick={() => openEdit(s)}><Edit2 size={12} /></Btn>
                    <Btn variant="ghost" size="sm" onClick={() => del(s.id)}><Trash2 size={12} className="text-red-400" /></Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal === "add" ? "Nouveau fournisseur" : "Modifier fournisseur"} onClose={() => setModal(null)}>
          <div className="flex flex-col gap-3">
            <Input label="Nom du fournisseur" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input label="Téléphone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <Input label="Produits fournis" value={form.products} onChange={e => setForm({ ...form, products: e.target.value })} />
            <Input label="Adresse" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="secondary" onClick={() => setModal(null)}>Annuler</Btn>
            <Btn onClick={save}><CheckCircle size={14} />Enregistrer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Reports ──────────────────────────────────────────────────────────────────
function Reports({ transactions, products }: { transactions: Transaction[]; products: Product[] }) {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly" | "inventory">("daily");

  const dailyTxns = transactions.filter(t => t.date === "2024-01-18");
  const weeklyTxns = transactions.filter(t => t.date >= "2024-01-12");
  const monthlyTxns = transactions.filter(t => t.date >= "2024-01-01");

  const periodData = period === "daily" ? dailyTxns : period === "weekly" ? weeklyTxns : period === "monthly" ? monthlyTxns : [];
  const periodTotal = periodData.reduce((s, t) => s + t.total, 0);
  const periodProfit = Math.round(periodTotal * 0.22);

  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> = {};
    transactions.forEach(t => t.items.forEach(i => {
      if (!map[i.productId]) map[i.productId] = { name: i.name, qty: 0, revenue: 0 };
      map[i.productId].qty += i.qty;
      map[i.productId].revenue += i.qty * i.price;
    }));
    return Object.entries(map).sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 5);
  }, [transactions]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Rapports</h2>
        <div className="flex items-center gap-1 bg-card border border-border rounded-lg p-1">
          {(["daily", "weekly", "monthly", "inventory"] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {p === "daily" ? "Jour" : p === "weekly" ? "Semaine" : p === "monthly" ? "Mois" : "Stock"}
            </button>
          ))}
        </div>
      </div>

      {period !== "inventory" ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Chiffre d'affaires" value={fmt(periodTotal)} icon={DollarSign} color="green" />
            <Stat label="Transactions" value={String(periodData.length)} icon={ShoppingCart} color="blue" />
            <Stat label="Bénéfice estimé" value={fmt(periodProfit)} icon={TrendingUp} color="purple" />
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <span className="text-sm font-semibold">Détail des ventes</span>
              <Badge variant="info">{periodData.length} transactions</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    {["ID", "Date", "Heure", "Client", "Articles", "Total", "Payé", "Caissier"].map(h => (
                      <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {periodData.map(t => (
                    <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
                      <td className="px-4 py-3 font-mono text-xs">{t.date}</td>
                      <td className="px-4 py-3 font-mono text-xs">{t.time}</td>
                      <td className="px-4 py-3">{t.customer}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.items.length} art.</td>
                      <td className="px-4 py-3 font-mono font-semibold">{fmt(t.total)}</td>
                      <td className="px-4 py-3 font-mono">{fmt(t.paid)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.cashier}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-border bg-muted/30">
                  <tr>
                    <td colSpan={5} className="px-4 py-3 text-sm font-semibold">Total</td>
                    <td className="px-4 py-3 font-mono font-bold text-primary">{fmt(periodTotal)}</td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-border"><span className="text-sm font-semibold">Top 5 produits (toutes périodes)</span></div>
            <div className="divide-y divide-border">
              {topProducts.map(([id, data], i) => (
                <div key={id} className="px-4 py-3 flex items-center gap-4">
                  <span className="text-xs font-mono text-muted-foreground w-5">#{i + 1}</span>
                  <div className="flex-1"><div className="text-sm font-medium">{data.name}</div><div className="text-xs font-mono text-muted-foreground">{data.qty} unités vendues</div></div>
                  <span className="font-mono font-semibold text-sm">{fmt(data.revenue)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-border"><span className="text-sm font-semibold">Rapport d'inventaire</span></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {["ID", "Produit", "Catégorie", "Prix unit.", "Stock actuel", "Valeur", "Statut"].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.id}</td>
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                    <td className="px-4 py-3 font-mono">{fmt(p.price)}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{p.quantity}</td>
                    <td className="px-4 py-3 font-mono">{fmt(p.price * p.quantity)}</td>
                    <td className="px-4 py-3"><Badge variant={p.quantity === 0 ? "danger" : p.quantity <= p.minStock ? "warning" : "success"}>{p.quantity === 0 ? "Épuisé" : p.quantity <= p.minStock ? "Stock bas" : "Normal"}</Badge></td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-border bg-muted/30">
                <tr>
                  <td colSpan={5} className="px-4 py-3 text-sm font-semibold">Valeur totale du stock</td>
                  <td className="px-4 py-3 font-mono font-bold text-primary">{fmt(products.reduce((s, p) => s + p.price * p.quantity, 0))}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── User Management ──────────────────────────────────────────────────────────
function UserManagement({ users, setUsers }: { users: User[]; setUsers: (u: User[]) => void }) {
  const [modal, setModal] = useState<null | "add" | "edit" | "reset">(null);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", username: "", password: "", role: "cashier" as Role });
  const [newPass, setNewPass] = useState("");

  const openAdd = () => { setForm({ name: "", username: "", password: "", role: "cashier" }); setModal("add"); };
  const openEdit = (u: User) => { setEditing(u); setForm({ name: u.name, username: u.username, password: u.password, role: u.role }); setModal("edit"); };
  const openReset = (u: User) => { setEditing(u); setNewPass(""); setModal("reset"); };

  const save = () => {
    const usr: User = { ...form, id: editing?.id || `u${users.length + 1}`, active: true };
    if (modal === "add") setUsers([...users, usr]);
    else setUsers(users.map(u => u.id === editing?.id ? usr : u));
    setModal(null);
  };

  const resetPass = () => {
    setUsers(users.map(u => u.id === editing?.id ? { ...u, password: newPass } : u));
    setModal(null);
  };

  const del = (id: string) => { if (confirm("Supprimer cet utilisateur ?")) setUsers(users.filter(u => u.id !== id)); };
  const toggle = (id: string) => setUsers(users.map(u => u.id === id ? { ...u, active: !u.active } : u));

  const roleLabel = (r: Role) => r === "admin" ? "Administrateur" : r === "manager" ? "Manager" : "Caissier";
  const roleBadge = (r: Role) => r === "admin" ? "danger" : r === "manager" ? "info" : "default";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Gestion des utilisateurs</h2>
        <Btn onClick={openAdd}><Plus size={14} />Nouvel utilisateur</Btn>
      </div>
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              {["ID", "Nom complet", "Identifiant", "Rôle", "Statut", "Actions"].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{u.id}</td>
                <td className="px-4 py-3 font-medium flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-xs font-semibold text-primary">{u.name[0]}</div>
                  {u.name}
                </td>
                <td className="px-4 py-3 font-mono text-muted-foreground">{u.username}</td>
                <td className="px-4 py-3"><Badge variant={roleBadge(u.role)}>{roleLabel(u.role)}</Badge></td>
                <td className="px-4 py-3"><Badge variant={u.active ? "success" : "default"}>{u.active ? "Actif" : "Inactif"}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Btn variant="ghost" size="sm" onClick={() => openEdit(u)}><Edit2 size={12} /></Btn>
                    <Btn variant="ghost" size="sm" onClick={() => openReset(u)}><RefreshCw size={12} /></Btn>
                    <Btn variant="ghost" size="sm" onClick={() => toggle(u.id)}><Shield size={12} className={u.active ? "text-amber-500" : "text-green-500"} /></Btn>
                    <Btn variant="ghost" size="sm" onClick={() => del(u.id)}><Trash2 size={12} className="text-red-400" /></Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(modal === "add" || modal === "edit") && (
        <Modal title={modal === "add" ? "Nouvel utilisateur" : "Modifier utilisateur"} onClose={() => setModal(null)}>
          <div className="flex flex-col gap-3">
            <Input label="Nom complet" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input label="Nom d'utilisateur" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
            <Input label="Mot de passe" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            <Select label="Rôle" value={form.role} onChange={e => setForm({ ...form, role: e.target.value as Role })}>
              <option value="admin">Administrateur</option>
              <option value="manager">Manager</option>
              <option value="cashier">Caissier</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="secondary" onClick={() => setModal(null)}>Annuler</Btn>
            <Btn onClick={save} disabled={!form.name || !form.username}><CheckCircle size={14} />Enregistrer</Btn>
          </div>
        </Modal>
      )}
      {modal === "reset" && (
        <Modal title={`Réinitialiser le mot de passe — ${editing?.name}`} onClose={() => setModal(null)}>
          <Input label="Nouveau mot de passe" type="password" value={newPass} onChange={e => setNewPass(e.target.value)} />
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="secondary" onClick={() => setModal(null)}>Annuler</Btn>
            <Btn onClick={resetPass} disabled={!newPass}><RefreshCw size={14} />Réinitialiser</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV_ITEMS: { id: Module; label: string; icon: any; roles: Role[] }[] = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard, roles: ["admin", "manager", "cashier"] },
  { id: "sales", label: "Point de vente", icon: ShoppingCart, roles: ["admin", "manager", "cashier"] },
  { id: "products", label: "Produits", icon: Package, roles: ["admin", "manager", "cashier"] },
  { id: "inventory", label: "Inventaire", icon: Warehouse, roles: ["admin", "manager"] },
  { id: "customers", label: "Clients", icon: Users, roles: ["admin", "manager", "cashier"] },
  { id: "suppliers", label: "Fournisseurs", icon: Truck, roles: ["admin", "manager"] },
  { id: "reports", label: "Rapports", icon: BarChart3, roles: ["admin", "manager"] },
  { id: "users", label: "Utilisateurs", icon: Settings, roles: ["admin"] },
];

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [module, setModule] = useState<Module>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(SEED_CUSTOMERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(SEED_SUPPLIERS);
  const [transactions, setTransactions] = useState<Transaction[]>(SEED_TRANSACTIONS);
  const [users, setUsers] = useState<User[]>(SEED_USERS);

  if (!currentUser) return <LoginScreen onLogin={u => { setCurrentUser(u); setModule("dashboard"); }} />;

  const navItems = NAV_ITEMS.filter(n => n.roles.includes(currentUser.role));
  const lowStockCount = products.filter(p => p.quantity <= p.minStock).length;

  const roleLabel = (r: Role) => r === "admin" ? "Administrateur" : r === "manager" ? "Manager" : "Caissier";

  const renderModule = () => {
    switch (module) {
      case "dashboard": return <Dashboard transactions={transactions} products={products} />;
      case "products": return <Products products={products} setProducts={setProducts} role={currentUser.role} />;
      case "sales": return <Sales products={products} setProducts={setProducts} transactions={transactions} setTransactions={setTransactions} cashier={currentUser.name} />;
      case "inventory": return <Inventory products={products} transactions={transactions} />;
      case "customers": return <Customers customers={customers} setCustomers={setCustomers} transactions={transactions} />;
      case "suppliers": return <Suppliers suppliers={suppliers} setSuppliers={setSuppliers} />;
      case "reports": return <Reports transactions={transactions} products={products} />;
      case "users": return <UserManagement users={users} setUsers={setUsers} />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-56 bg-[#0a1f12] flex flex-col transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center shrink-0">
              <DollarSign size={16} className="text-white" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm leading-none">GestioPro</div>
              <div className="text-green-400/60 text-[10px] font-mono">v2.0 · FCFA</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2 overflow-y-auto">
          <div className="mb-1">
            <p className="px-3 py-1 text-[10px] font-semibold text-white/20 uppercase tracking-widest">Navigation</p>
          </div>
          {navItems.map(item => {
            const active = module === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setModule(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all mb-0.5 text-left ${active ? "bg-green-600/20 text-green-400 border border-green-600/30" : "text-white/50 hover:text-white/80 hover:bg-white/5"}`}
              >
                <item.icon size={15} />
                <span className="flex-1">{item.label}</span>
                {item.id === "inventory" && lowStockCount > 0 && (
                  <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{lowStockCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-2 mb-2 px-1">
            <div className="w-7 h-7 bg-green-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">{currentUser.name[0]}</div>
            <div className="min-w-0">
              <div className="text-white text-xs font-medium truncate">{currentUser.name}</div>
              <div className="text-white/40 text-[10px] font-mono">{roleLabel(currentUser.role)}</div>
            </div>
          </div>
          <button onClick={() => setCurrentUser(null)} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
            <LogOut size={12} />Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-12 bg-card border-b border-border flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden text-muted-foreground hover:text-foreground"><Menu size={18} /></button>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
              <span className="text-foreground font-medium">{navItems.find(n => n.id === module)?.label}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {lowStockCount > 0 && (
              <div className="flex items-center gap-1.5 text-amber-600 text-xs font-medium">
                <Bell size={13} />
                <span className="hidden sm:inline">{lowStockCount} alerte{lowStockCount > 1 ? "s" : ""} stock</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center text-[10px] font-semibold text-primary">{currentUser.name[0]}</div>
              <span className="hidden sm:inline">{currentUser.name}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderModule()}
        </main>
      </div>
    </div>
  );
}
