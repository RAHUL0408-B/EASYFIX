"use client";

import * as React from "react";
import { cn } from "./Button";
import { motion, HTMLMotionProps } from "framer-motion";

export interface SkeletonProps extends Omit<HTMLMotionProps<"div">, "ref"> {}

export function Skeleton({
  className,
  ...props
}: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
      transition={{
        repeat: Infinity,
        repeatType: "reverse",
        duration: 1,
        ease: "easeInOut",
      }}
      className={cn("rounded-md bg-muted", className)}
      {...props}
    />
  );
}
