'use client'

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { deleteAccount } from "@/app/my/actions"
import { Loader2, Trash2 } from "lucide-react"

export function DeleteAccountButton() {
  const [isDeleting, setIsDeleting] = useState(false)
  
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "确定要删除您的账户吗？\n\n此操作将永久删除您的所有数据（包括积分、历史记录等），且无法撤销。"
    )
    
    if (!confirmed) return

    setIsDeleting(true)
    try {
      await deleteAccount()
      // The server action will handle the redirect, but just in case:
      // We can also clear client-side storage if you use any
      // localStorage.clear(); 
    } catch (error) {
      console.error(error)
      alert("删除失败，请确保后台配置了 Service Role Key")
      setIsDeleting(false)
    }
  }

  return (
    <Button 
      variant="destructive" 
      onClick={handleDelete} 
      disabled={isDeleting}
    >
      {isDeleting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          删除中...
        </>
      ) : (
        <>
          <Trash2 className="mr-2 h-4 w-4" />
          删除账户
        </>
      )}
    </Button>
  )
}
