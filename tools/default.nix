{
  inputs,
  envs,
  hardenedServiceConfig,
  ...
}:
let
  name = "aleria-tools";
in
{
  flake.nixosModules.${name} =
    {
      lib,
      pkgs,
      hostinfo,
      ...
    }:
    let
      domain = "tools.${hostinfo.domainPrefix}aleria.cloud";
      stateDir = "/var/lib/aleria/tools";
    in
    {
      nixpkgs.overlays = [ inputs.self.overlays.default ];

      services.caddy.virtualHosts.${domain}.extraConfig = ''
        reverse_proxy :${envs.tools.PORT} {
            transport http {
                dial_timeout 60m
            }
        }
        import cors
      '';

      systemd.services.${name} = {
        before = [ "caddy.service" ];
        wantedBy = [ "multi-user.target" ];
        path = with pkgs; [ ffmpeg ];
        environment = envs.tools // {
          XDG_CACHE_HOME = "${stateDir}/.cache";
          HF_HUB_CACHE = "${stateDir}/hf-hub-cache";
          NUMBA_CACHE_DIR = "${stateDir}/numba-cache"; # whisperx
          PYANNOTE_CACHE = "${stateDir}/pyannote-cache"; # whisperx
          LD_LIBRARY_PATH = "/run/opengl-driver/lib";
        };
        serviceConfig = hardenedServiceConfig // {
          ExecStart = lib.getExe pkgs.${name};
          ExecStartPre = pkgs.writeShellScript "${name}-pre-start" ''
            if [[ ! -d data ]]; then
              mkdir data
            fi
          '';

          Restart = "on-failure";
          RestartSec = "5s";

          DynamicUser = true;

          StateDirectory = lib.removePrefix "/var/lib/" stateDir;
          WorkingDirectory = stateDir;
          BindReadOnlyPaths = "${./public}:${stateDir}/public";

          # override hardened config
          PrivateNetwork = false;
          PrivateDevices = false; # access to GPU
        };
      };
    };

  perSystem =
    {
      lib,
      mkPoetryApplication,
      defaultPoetryOverrides,
      ...
    }:
    {
      packages.${name} =
        (mkPoetryApplication {
          projectDir = ./.;
          meta.mainProgram = name;
          # TODO take time to push it all to upstream
          overrides = defaultPoetryOverrides.extend (
            final: prev: {
              drf-flex-fields = prev.drf-flex-fields.overridePythonAttrs (oa: {
                buildInputs = oa.buildInputs or [ ] ++ [ final.setuptools ];
              });
              hyperpyyaml = prev.hyperpyyaml.overridePythonAttrs (oa: {
                buildInputs = oa.buildInputs or [ ] ++ [ final.setuptools ];
              });
              drf-excel = prev.drf-excel.overridePythonAttrs (oa: {
                buildInputs = oa.buildInputs or [ ] ++ [
                  final.setuptools
                  final.setuptools-scm
                ];
              });

              torchaudio = prev.torchaudio.overridePythonAttrs (oa: {
                autoPatchelfIgnoreMissingDeps = true;
                preFixup =
                  with final;
                  lib.optionals (!stdenv.isDarwin) ''
                    addAutoPatchelfSearchPath "${torch}/${python.sitePackages}/torch/lib"
                  '';
                buildInputs = oa.buildInputs or [ ] ++ [ final.torch ];
              });

              safetensors = prev.safetensors.overridePythonAttrs (
                oa: with final.pkgs; rec {
                  src = fetchFromGitHub {
                    owner = "huggingface";
                    repo = "safetensors";
                    rev = "v${oa.version}";
                    hash = "sha256-Rc+o7epQJ8qEvdgbFnGvXxBr/U4eULZwkKNEaPlJkyU=";
                  };
                  sourceRoot = "${src.name}/bindings/python";
                  cargoDeps = rustPlatform.importCargoLock { lockFile = "${src.out}/bindings/python/Cargo.lock"; };
                  nativeBuildInputs = oa.nativeBuildInputs or [ ] ++ [
                    cargo
                    maturin
                    rustPlatform.cargoSetupHook
                    rustPlatform.maturinBuildHook
                  ];
                }
              );
              tokenizers = prev.tokenizers.overridePythonAttrs (
                oa: with final.pkgs; rec {
                  src = fetchFromGitHub {
                    owner = "huggingface";
                    repo = "tokenizers";
                    rev = "v${oa.version}";
                    hash = "sha256-lWvCu2hDJFzK6IUBJ4yeL4eZkOA08LHEMfiKXVvkog8=";
                  };
                  sourceRoot = "${src.name}/bindings/python";
                  cargoDeps = rustPlatform.importCargoLock { lockFile = "${src.out}/bindings/python/Cargo.lock"; };
                  preConfigure = ''
                    cargo update --offline
                  '';
                  nativeBuildInputs = oa.nativeBuildInputs or [ ] ++ [
                    cargo
                    maturin
                    rustPlatform.cargoSetupHook
                    rustPlatform.maturinBuildHook
                  ];
                }
              );

              pyannote-audio = prev.pyannote-audio.overridePythonAttrs (oa: {
                buildInputs = oa.buildInputs or [ ] ++ [ final.pyscaffold ];
              });
              pyscaffold = prev.pyscaffold.overridePythonAttrs (_oa: rec {
                version = "3.2";
                src = final.fetchPypi {
                  pname = "PyScaffold";
                  inherit version;
                  hash = "sha256-VUJ3NcrVCepB/IpimNGkkP8ZEI3b0Nu+40bG41Jn3do=";
                };
              });
            }
          );
        }).overridePythonAttrs
          (oa: {
            makeWrapperArgs =
              let
                libs = with oa.passthru.python.pkgs; [
                  nvidia-cudnn-cu12 # needs for whisperx (faster-whisper)
                  nvidia-cuda-nvrtc-cu12 # needs for whisperx (faster-whisper)
                ];
              in
              [ "--suffix LD_LIBRARY_PATH : ${lib.makeLibraryPath libs}" ];
          });
    };
}
