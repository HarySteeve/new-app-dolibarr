import { useState, useEffect } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Lucide Icons
import { LogOut, Monitor, ShieldAlert } from "lucide-react";
import Dashboard from "@/features/dashboard/Dashboard";

export default function AdminLayout() {
    const location = useLocation();
    
    const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
        dashboards: false,
        imports: false,
        users: false,
        salaires: false, 
        joursFeries: false,
    });

    const userInitials = "AD";

    const handleLogout = () => {};

    const toggleMenu = (menu: string) => {
        setOpenMenus((prev) => ({ ...prev, [menu]: !prev[menu] }));
    };

    const isActive = (path: string) => location.pathname === path;

    const toggleDarkMode = (checked: boolean) => {
        if (checked) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    };

    const currentView = "back";

    return (
        <div className="flex min-h-screen w-full bg-background text-foreground">
        
            {/* ─── SIDEBAR STYLE GLPI 11 ─── */}
            <aside className="w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col justify-between shrink-0">
                <div className="sticky top-0 z-50 flex flex-col gap-6 overflow-y-auto max-h-[calc(100vh-80px)]">
                    {/* Logo */}
                    <div className="h-16 flex items-center px-6 border-b border-sidebar-border gap-2 shrink-0">
                        <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center font-bold text-sidebar-primary-foreground text-sm">
                            D
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold tracking-tight text-sm leading-none text-sidebar-foreground">Dolibarr Alternate</span>
                            <span className="text-[10px] text-muted-foreground">Version 23.0.3</span>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="px-3 flex flex-col gap-1">
                         {/* MENU : DASHBOARD */}
                        <div className="flex flex-col gap-1">
                            <Button
                                variant="ghost"
                                onClick={() => toggleMenu("dashboards")}
                                className="w-full justify-between hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 py-2 h-auto"
                            >
                                <span>Dashboards</span>
                                <span className={`transition-transform text-[10px] ${openMenus.dashboards ? "rotate-90" : ""}`}>▶</span>
                            </Button>
                        
                            {openMenus.dashboards && (
                                <div className="flex flex-col gap-1 pl-2 border-l border-sidebar-border ml-3 mt-1">
                                    {currentView === "back" && (
                                        <Link to="/" className="w-full">
                                        <Button
                                            variant={isActive("/") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Dashboard
                                        </Button>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                        {/* MENU : IMPORTs */}
                        <div className="flex flex-col gap-1">
                            <Button
                                variant="ghost"
                                onClick={() => toggleMenu("imports")}
                                className="w-full justify-between hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 py-2 h-auto"
                            >
                                <span>Imports</span>
                                <span className={`transition-transform text-[10px] ${openMenus.imports ? "rotate-90" : ""}`}>▶</span>
                            </Button>
                        
                            {openMenus.imports && (
                                <div className="flex flex-col gap-1 pl-2 border-l border-sidebar-border ml-3 mt-1">
                                    {currentView === "back" && (
                                        <Link to="/admin/import" className="w-full">
                                        <Button
                                            variant={isActive("/admin/import") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/admin/import") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Import general
                                        </Button>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                        {/* MENU : USERS */}
                        <div className="flex flex-col gap-1">
                            <Button
                                variant="ghost"
                                onClick={() => toggleMenu("users")}
                                className="w-full justify-between hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 py-2 h-auto"
                            >
                                <span>Users</span>
                                <span className={`transition-transform text-[10px] ${openMenus.users ? "rotate-90" : ""}`}>▶</span>
                            </Button>
                        
                            {openMenus.users && (
                                <div className="flex flex-col gap-1 pl-2 border-l border-sidebar-border ml-3 mt-1">
                                    {currentView === "back" && (
                                        <Link to="/users" className="w-full">
                                        <Button
                                            variant={isActive("/users") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/users") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Liste Users
                                        </Button>
                                        </Link>
                                    )}
                                    {currentView === "back" && (
                                        <Link to="/users/withoutfilters" className="w-full">
                                        <Button
                                            variant={isActive("/users/withoutfilters") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/users/withoutfilters") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Liste Users sans filtres
                                        </Button>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                        {/* MENU : SALAIRES */}
                        <div className="flex flex-col gap-1">
                            <Button
                                variant="ghost"
                                onClick={() => toggleMenu("salaires")}
                                className="w-full justify-between hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 py-2 h-auto"
                            >
                                <span>Salaires et payments</span>
                                <span className={`transition-transform text-[10px] ${openMenus.salaires ? "rotate-90" : ""}`}>▶</span>
                            </Button>
                        
                            {openMenus.salaires && (
                                <div className="flex flex-col gap-1 pl-2 border-l border-sidebar-border ml-3 mt-1">
                                    {/* {currentView === "back" && (
                                        <Link to="/salaries/create" className="w-full">
                                        <Button
                                            variant={isActive("/salaries/create") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/salaries/create") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Creation Salaire
                                        </Button>
                                        </Link>
                                    )} */}
                                    {currentView === "back" && (
                                        <Link to="/salaries" className="w-full">
                                        <Button
                                            variant={isActive("/salaries") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/salaries") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Liste Salaires
                                        </Button>
                                        </Link>
                                    )}

                                    {currentView === "back" && (
                                        <Link to="/salaries/alea" className="w-full">
                                        <Button
                                            variant={isActive("/salaries/alea") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/salaries/alea") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Liste Salaires Alea
                                        </Button>
                                        </Link>
                                    )}

                                    {currentView === "back" && (
                                        <Link to="/salaries/users" className="w-full">
                                        <Button
                                            variant={isActive("/salaries/users") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/salaries/users") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Generer salaires multiples
                                        </Button>
                                        </Link>
                                    )}

                                    {currentView === "back" && (
                                        <Link to="/salaries/users/alea" className="w-full">
                                        <Button
                                            variant={isActive("/salaries/users/alea") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/salaries/users/alea") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Generer salaires multiples Alea
                                        </Button>
                                        </Link>
                                    )}

                                    {currentView === "back" && (
                                        <Link to="/payments/users/alea" className="w-full">
                                        <Button
                                            variant={isActive("/payments/users/alea") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/payments/users/alea") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Generer payments multiples Alea
                                        </Button>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* MENU : JOURS FERIES */}
                        <div className="flex flex-col gap-1">
                            <Button
                                variant="ghost"
                                onClick={() => toggleMenu("joursFeries")}
                                className="w-full justify-between hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 py-2 h-auto"
                            >
                                <span>Jours feries</span>
                                <span className={`transition-transform text-[10px] ${openMenus.joursFeries ? "rotate-90" : ""}`}>▶</span>
                            </Button>
                        
                            {openMenus.joursFeries && (
                                <div className="flex flex-col gap-1 pl-2 border-l border-sidebar-border ml-3 mt-1">
                                    {/* {currentView === "back" && (
                                        <Link to="/salaries/create" className="w-full">
                                        <Button
                                            variant={isActive("/salaries/create") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/salaries/create") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Creation Salaire
                                        </Button>
                                        </Link>
                                    )} */}
                                    {currentView === "back" && (
                                        <Link to="/holidays/" className="w-full">
                                        <Button
                                            variant={isActive("/holidays/") ? "secondary" : "ghost"}
                                            className={`w-full justify-start h-9 text-sm px-3 ${
                                                isActive("/holidays/") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80"
                                            }`}
                                        >
                                            Liste jours feries
                                        </Button>
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                    </nav>
                </div>

                {/* Pied de la Sidebar */}
                <div className="p-4 border-t border-sidebar-border flex flex-col gap-3 bg-muted/20 shrink-0">
                    <div className="flex items-center justify-between px-2">
                        <span className="text-xs text-muted-foreground font-medium">Mode Sombre</span>
                        <Switch onCheckedChange={toggleDarkMode} />
                    </div>
                </div>
            </aside>

            {/* CONTENU PRINCIPAL */}
            <div className="flex flex-col flex-1 min-w-0">
                <header className="sticky top-0 z-50 h-16 border-b border-border bg-card text-card-foreground flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground uppercase tracking-wider text-xs bg-muted px-2 py-0.5 rounded border">
                            Vue : {currentView === "back" ? "Admin (Back)" : "Standard (Front)"}
                        </span>
                        <span>/</span>
                        <span className="text-foreground font-medium capitalize">
                            {location.pathname.split("/").pop() || "Dashboard"}
                        </span>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="h-6 w-px bg-border" />
                            {/* Badge Utilisateur */}
                            <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs border border-primary/20">
                                {userInitials}
                                </div>
                                <div className="flex flex-col hidden md:flex">
                                <span className="text-xs font-semibold leading-none">{"Administrateur"}</span>
                                <span className="text-[10px] text-muted-foreground mt-0.5">
                                    Rôle: {currentView === "back" ? "Super Admin" : "User"}
                                </span>
                                </div>
                            </div>

                            <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={handleLogout}
                                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                title="Se déconnecter"
                            >
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-6 overflow-y-auto bg-background">
                    <div className="max-w-7xl mx-auto flex flex-col gap-6">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}