# python3 social/listen.py video.mp4 ...   -> writes down the words that can really be heard, to compare with the script
import sys,subprocess,os,numpy as np,sherpa_onnx as so
D=(os.environ.get('LISTEN_MODEL') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'models/sherpa-onnx-whisper-base.en'))+'/base.en-'
r=so.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='en',task='transcribe')
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32);s=r.create_stream();s.accept_waveform(16000,x);r.decode_stream(s);print('HEARD in',os.path.basename(f)+':',s.result.text.strip())
