import React, { useState } from 'react';
import { Server, Database, ShieldCheck, Cpu, Layers } from 'lucide-react';

type Section = 'DGX_SETUP' | 'VLLM_CONFIG' | 'FEITH_CONNECT' | 'PROD_ARCH';

export const SetupGuide: React.FC = () => {
  const [activeSection, setActiveSection] = useState<Section>('DGX_SETUP');

  const navItems = [
    { id: 'DGX_SETUP', label: '1. DGX & Drivers', icon: Server },
    { id: 'VLLM_CONFIG', label: '2. Llama 3.1 & vLLM', icon: Cpu },
    { id: 'FEITH_CONNECT', label: '3. Feith ETL Pipeline', icon: Database },
    { id: 'PROD_ARCH', label: '4. Production Architecture', icon: Layers },
  ];

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">
      {/* Navigation */}
      <div className="w-64 flex-shrink-0 flex flex-col gap-2">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">
          Installation Guide
        </h3>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id as Section)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeSection === item.id
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </button>
        ))}

        <div className="mt-8 p-4 bg-slate-900 rounded-xl border border-slate-800">
          <h4 className="text-slate-200 font-semibold mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            Security Note
          </h4>
          <p className="text-xs text-slate-500">
            This installation runs entirely on-premise (Air-Gapped). Ensure your DGX has access to
            local PyPI mirrors if internet is restricted.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-8 overflow-y-auto shadow-xl">
        {activeSection === 'DGX_SETUP' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <header className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                <Server className="w-8 h-8 text-purple-500" />
                Phase 1: DGX Hardware Preparation
              </h2>
              <p className="text-slate-400 mt-2">
                Prerequisites for running Llama 3.1 70B on NVIDIA A100/H100.
              </p>
            </header>

            <Step
              num="01"
              title="Install NVIDIA Drivers & CUDA"
              desc="Ensure the host OS (Ubuntu 22.04 LTS recommended) has the latest proprietary drivers."
            >
              <CodeBlock
                code={`
# Verify NVIDIA GPU detection
nvidia-smi

# If missing, install drivers
sudo apt update
sudo apt install -y ubuntu-drivers-common
sudo ubuntu-drivers autoinstall
sudo reboot
                    `}
              />
            </Step>

            <Step
              num="02"
              title="Install NVIDIA Container Toolkit"
              desc="Required to pass GPU access to Docker containers."
            >
              <CodeBlock
                code={`
curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | sudo gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg \
  && curl -s -L https://nvidia.github.io/libnvidia-container/stable/deb/nvidia-container-toolkit.list | \
  sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | \
  sudo tee /etc/apt/sources.list.d/nvidia-container-toolkit.list

sudo apt-get update
sudo apt-get install -y nvidia-container-toolkit
sudo nvidia-ctk runtime configure --runtime=docker
sudo systemctl restart docker
                    `}
              />
            </Step>
          </div>
        )}

        {activeSection === 'VLLM_CONFIG' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <header className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                <Cpu className="w-8 h-8 text-purple-500" />
                Phase 2: vLLM & Model Deployment
              </h2>
              <p className="text-slate-400 mt-2">
                Setting up the Inference Engine for high-throughput batch processing.
              </p>
            </header>

            <Step
              num="01"
              title="Download Model Weights"
              desc="Get Llama 3.1 70B Instruct (requires HuggingFace approval)."
            >
              <CodeBlock
                code={`
pip install huggingface-hub

# Login with your HF token
huggingface-cli login

# Download to local storage (for air-gapped persistence)
huggingface-cli download meta-llama/Meta-Llama-3.1-70B-Instruct \
    --local-dir /data/models/llama-3.1-70b \
    --local-dir-use-symlinks False
                     `}
              />
            </Step>

            <Step num="02" title="Launch vLLM Container" desc="Start the API server using Docker.">
              <CodeBlock
                code={`
docker run -d --name vllm-server \\
    --runtime nvidia \\
    --gpus '"device=0,1,2,3,4,5,6,7"' \\
    -v /data/models:/models \\
    -p 8000:8000 \\
    --ipc=host \\
    vllm/vllm-openai:latest \\
    --model /models/llama-3.1-70b \\
    --tensor-parallel-size 8 \\
    --gpu-memory-utilization 0.9 \\
    --max-model-len 8192
                     `}
              />
              <div className="mt-2 text-xs text-amber-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Ensure you use --tensor-parallel-size 8 for the 70B model to fit in memory
                efficiently.
              </div>
            </Step>
          </div>
        )}

        {activeSection === 'FEITH_CONNECT' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <header className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                <Database className="w-8 h-8 text-purple-500" />
                Phase 3: Feith ETL Pipeline
              </h2>
              <p className="text-slate-400 mt-2">
                Connecting the Legacy Database to the AI Engine.
              </p>
            </header>

            <Step
              num="01"
              title="Database Drivers"
              desc="Install ODBC drivers for Feith (SQL Server or Oracle)."
            >
              <CodeBlock
                code={`
# For SQL Server (MSSQL)
sudo su
curl https://packages.microsoft.com/keys/microsoft.asc | apt-key add -
curl https://packages.microsoft.com/config/ubuntu/22.04/prod.list > /etc/apt/sources.list.d/mssql-release.list
apt-get update
ACCEPTED_EULA=Y apt-get install -y msodbcsql17 unixodbc-dev
                     `}
              />
            </Step>

            <Step num="02" title="Python Environment" desc="Set up the backend services.">
              <CodeBlock
                code={`
cd /opt/blackbox-sentinel/feith-migration

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure Connection
cp config/.env.example config/.env.dgx_prod
nano config/.env.dgx_prod
                     `}
              />
            </Step>

            <Step num="03" title="Run Migration" desc="Execute the pipeline.">
              <CodeBlock
                code={`
# Dry run check
python3 run_migration.py --check

# Start production batch
python3 run_migration.py --batch-size 50
                     `}
              />
            </Step>
          </div>
        )}

        {activeSection === 'PROD_ARCH' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
            <header className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-8 h-8 text-green-500" />
                Phase 4: Production Architecture (Ideal Solution)
              </h2>
              <p className="text-slate-400 mt-2">
                Roadmap for moving from POC to Enterprise Production.
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-700">
                <h3 className="text-lg font-bold text-slate-200 mb-4">Current POC State</h3>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div> Python Script
                    Orchestration
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div> Direct SQL
                    Connection
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div> Local Logging
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div> Manual Error
                    Handling
                  </li>
                </ul>
              </div>
              <div className="bg-green-950/20 p-6 rounded-xl border border-green-500/30">
                <h3 className="text-lg font-bold text-green-400 mb-4">Target Production State</h3>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>{' '}
                    <strong>LangGraph</strong> for Agentic Orchestration
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>{' '}
                    <strong>PostgreSQL</strong> Staging Layer
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>{' '}
                    <strong>Prometheus/Grafana</strong> Monitoring
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>{' '}
                    <strong>Kubernetes</strong> Deployment
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
              <h4 className="font-bold text-slate-200 mb-2">Why LangGraph?</h4>
              <p className="text-sm text-slate-400 mb-4">
                For complex migrations, data often requires multi-step reasoning (e.g., "If invoice
                date is missing, look at filename, if that fails, OCR the header"). LangGraph allows
                us to build stateful graphs where "agents" can retry, correct errors, and ask for
                human input dynamically.
              </p>
              <CodeBlock
                code={`
# Future LangGraph Workflow Example
workflow.add_node("extract", extract_feith_record)
workflow.add_node("validate", validate_schema)
workflow.add_node("human_review", request_human_input)

workflow.add_edge("extract", "validate")
workflow.add_conditional_edges(
    "validate",
    check_confidence,
    {
        "high": "load_db",
        "low": "human_review"
    }
)
                    `}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Step: React.FC<{ num: string; title: string; desc: string; children: React.ReactNode }> = ({
  num,
  title,
  desc,
  children,
}) => (
  <div className="flex gap-4">
    <div className="flex-shrink-0 w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-bold text-slate-400 border border-slate-700">
      {num}
    </div>
    <div className="flex-1">
      <h3 className="text-lg font-bold text-slate-200">{title}</h3>
      <p className="text-sm text-slate-500 mb-3">{desc}</p>
      {children}
    </div>
  </div>
);

const CodeBlock: React.FC<{ code: string }> = ({ code }) => (
  <div className="bg-black rounded-lg p-4 border border-slate-800 overflow-x-auto">
    <pre className="text-xs font-mono text-green-400 whitespace-pre">{code.trim()}</pre>
  </div>
);

// Helper Icon for Step
const AlertCircle = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </svg>
);
