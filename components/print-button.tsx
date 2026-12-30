"use client";
import { Printer } from "lucide-react";
export const PrintButton = () => <button className="btn no-print" onClick={() => print()}><Printer size={18} aria-hidden /> Print</button>;
