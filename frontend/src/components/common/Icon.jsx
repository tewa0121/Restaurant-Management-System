import React from 'react';
import {
  AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, Banknote, BarChart3, Bell, BookOpen, Calendar,
  ChefHat, Check, CheckCircle, CheckCircle2, ChevronRight, Clock, CreditCard, DollarSign, Download,
  Edit, Eye, FileText, Flame, Heart, HelpCircle, History, Home, Info, Loader2, Lock, LogOut, Mail,
  MapPin, Minus, Package, Plus, Printer, Receipt, RefreshCw, RotateCcw, Save, Search, Settings,
  ShoppingBag, ShoppingCart, Smartphone, Store, Tag, Trash2, TrendingUp, Truck, User, Users,
  Utensils, UtensilsCrossed, Wallet, X, XCircle,
} from 'lucide-react';

// Only icons the app already uses, so importing <Icon> adds nothing to the bundle.
// (`import * as Lucide` would pull in the entire library.) To allow another icon by
// name, import it above and add it here.
const REGISTRY = {
  AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, Banknote, BarChart3, Bell, BookOpen, Calendar,
  ChefHat, Check, CheckCircle, CheckCircle2, ChevronRight, Clock, CreditCard, DollarSign, Download,
  Edit, Eye, FileText, Flame, Heart, HelpCircle, History, Home, Info, Loader2, Lock, LogOut, Mail,
  MapPin, Minus, Package, Plus, Printer, Receipt, RefreshCw, RotateCcw, Save, Search, Settings,
  ShoppingBag, ShoppingCart, Smartphone, Store, Tag, Trash2, TrendingUp, Truck, User, Users,
  Utensils, UtensilsCrossed, Wallet, X, XCircle,
};

const BY_LOWERCASE = Object.fromEntries(Object.entries(REGISTRY).map(([key, component]) => [key.toLowerCase(), component]));

/**
 * <Icon name="utensils" />          // by name (case-insensitive, from the registry above)
 * <Icon icon={Bell} size={16} />    // or pass any lucide component directly (always works)
 * <Icon name="check" label="Done" /> // `label` makes it visible to screen readers
 */
export default function Icon({ name, icon, size = 20, color, className = '', label, ...props }) {
  let Component = null;

  if (typeof icon === 'function' || (icon && typeof icon === 'object')) Component = icon;
  else if (typeof name === 'function' || (name && typeof name === 'object')) Component = name;
  else if (typeof name === 'string' && name.trim()) Component = BY_LOWERCASE[name.trim().toLowerCase()];

  if (!Component) Component = HelpCircle;

  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return <Component size={size} color={color} className={className} {...a11y} {...props} />;
}
