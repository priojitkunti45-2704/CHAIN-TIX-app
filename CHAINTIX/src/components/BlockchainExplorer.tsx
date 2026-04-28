import React from 'react';
import { motion } from 'motion/react';
import { Block } from '../types';
import { Box, Hash, Activity, Clock } from 'lucide-react';

interface BlockchainExplorerProps {
  chain: Block[];
}

export const BlockchainExplorer: React.FC<BlockchainExplorerProps> = ({ chain }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <Activity className="text-brand-neon" size={20} />
        <h2 className="text-xl font-bold uppercase tracking-tight">Chain Explorer <span className="text-xs text-brand-neon opacity-50 ml-2">Live Node</span></h2>
      </div>

      <div className="grid gap-4">
        {chain.slice().reverse().map((block, i) => (
          <motion.div
            key={block.hash}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 bg-brand-surface border border-brand-border rounded-lg relative overflow-hidden group hover:border-brand-neon transition-colors"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand-bg border border-brand-border rounded group-hover:border-brand-neon/50">
                  <Box className="text-brand-neon" size={18} />
                </div>
                <div>
                  <div className="text-xs font-mono text-brand-muted uppercase">Block Index</div>
                  <div className="text-lg font-bold font-mono">#{block.index}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-[10px] font-mono text-brand-muted justify-end">
                  <Clock size={10} />
                  {new Date(block.timestamp).toLocaleTimeString()}
                </div>
                <div className="text-[10px] font-mono text-brand-neon opacity-70 mt-1 uppercase tracking-tighter">Verified Status: Final</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2 bg-brand-bg/50 rounded border border-brand-border/30">
                <Hash size={12} className="text-brand-muted" />
                <span className="text-[10px] font-mono text-brand-muted truncate w-full">{block.hash}</span>
              </div>
              
              {block.transactions.map((tx) => (
                <div key={tx.id} className="text-[11px] font-mono p-2 border-l-2 border-brand-neon bg-brand-neon/5 mt-1">
                  <div className="flex justify-between font-bold">
                    <span>{tx.type}</span>
                    <span className="text-brand-neon">₹{tx.amount}</span>
                  </div>
                  <div className="text-brand-muted flex justify-between mt-1">
                    <span>From: {tx.from.slice(0, 10)}...</span>
                    <span>To: {tx.to.slice(0, 10)}...</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
