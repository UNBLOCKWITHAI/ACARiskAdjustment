"use client";

import { useEffect, useRef, useState } from "react";
import { getUsers, readUser, resetDemo, saveUser, type Person } from "@/lib/data";
import { Button } from "./ui/button";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup,
  DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuItem,
} from "./ui/dropdown-menu";
import {
  AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription,
  AlertDialogCancel, AlertDialogAction,
} from "./ui/alert-dialog";

const focus = "focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring";
const item = `h-10 rounded-lg pl-3 text-sm ${focus}`;

export function UserMenu() {
  const [name, setName] = useState<Person>();
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    queueMicrotask(() => setName(readUser()));
  }, []);
  const user = getUsers().find(person => person.name === name);
  if (!user) return <div className="mt-4 h-[38px]" />;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger ref={trigger} render={<Button variant="ghost"
          className={`mt-4 h-[38px] w-full justify-start gap-2.5 rounded-lg border-0 px-3 text-left hover:bg-row-open aria-expanded:bg-row-open ${focus}`} />}>
          <span className="grid size-[30px] place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{user.initials}</span>
          <span>
            <span className="block text-sm font-semibold">{user.name}</span>
            <span className="block text-[13px]/[18px] font-normal text-muted-foreground">{user.role}</span>
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={8} finalFocus={confirming ? false : trigger}
          className="animate-none! w-[240px] rounded-xl border p-2 shadow-xl ring-0">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-3 py-1.5 text-[13px]/[18px] font-normal text-muted-foreground">Use the demo as</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={name} onValueChange={value => {
              const selected = getUsers().find(person => person.name === value);
              if (selected) {
                setName(selected.name);
                saveUser(selected.name);
              }
            }}>
              {getUsers().map(person => (
                <DropdownMenuRadioItem key={person.name} value={person.name} closeOnClick
                  className={`${item} aria-checked:font-semibold [&>span]:right-3`}>
                  {person.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="mx-0 my-1.5" />
          <DropdownMenuItem className={item} onClick={() => setConfirming(true)}>Reset demo</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent initialFocus={cancel} finalFocus={trigger} className="max-w-[440px]! p-6">
          <AlertDialogTitle className="text-base font-bold">Reset the demo?</AlertDialogTitle>
          <AlertDialogDescription>This removes the files, owners, reasons and comments you added.</AlertDialogDescription>
          <div className="flex justify-end gap-2">
            <AlertDialogCancel ref={cancel} variant="outline" className={`h-11 border-input bg-background ${focus}`}>Cancel</AlertDialogCancel>
            <AlertDialogAction className={`h-11 bg-primary text-primary-foreground ${focus}`} onClick={() => {
              resetDemo();
              window.location.replace("/");
            }}>Reset demo</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
