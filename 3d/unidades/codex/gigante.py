"""Valdmora · unidades a pie. Blender 4.2+.
Run: blender -b -P FACCTION.py -- /path/to/FACCTION.glb [--renders /path/to/renders]
All figures stand at their own origin. Shields are independent root objects.
The GLB names of the palm empties are intentionally repeated for each figure.
"""
import bpy, math, random, os, sys, base64, zlib, json, struct
from mathutils import Vector, Matrix, noise
from math import sin,cos,pi,sqrt
import numpy as np
F='gigante'
HEAD='c-oYmZMO8ft(+(H`YiFA8jDwcdj3;LJq3{J<JdQeSK@0QZ*{9B5(ElWg@69@pZ|FNdRm>O_wl?>S$(eYhky7!WAAsBchx?}sDH{|<87rpW0tm_-QW4Y{`m6V=i7SerItNst<%@<)kYt)l{NKmZ}au~r}gP?Yh})HE+4P1(Py_c>XR4G=N;=EPa932*tvMWbIm>G`}SGibMY*@zGDvEqkch)tNYSrqwDr-sqgmHyVqG;)wjH(tb6P2owfL5hVCnVy8dH(+T3fGN1qYb*HUV4W$0P$o|m`r>Wk)jO5bhiN5ti?{&GCKKJ{7SoxZ%3celoq;vt;t^}~Bv`Z9fIt1B;`RrlT2nx&Muy0u*vkFK=(?7X@TefZYnEP5<^uKe-(^{c+Ra;{xl+<Y&ybK_;bt(LsL=t=4|>W991NHZ_jOVBeOLl0}#x#H_r>vgqPFTd9F-l{%P-(3nXX0&#0e(0C<UG!Aq%k|;o(IZ-==|k^#uR2OuTYp>infcoHDo^V?3cZ8;?YnfAUDb`veb$`bffhtv&v^7wbzR;(ccnYpT6_KVn%z@RLErG`k?J>{>vcn|YweY-m9o#*&)%O>w?627SFAcMO#RinChw!(HOpG;S{vFNdVX<v)BDj1ex6$O{e{c5g!cQ+_nG?CaW2;yT#r`0?z`1d^Kw0rspnj@khCuR?AGjhm-=$8=4YIn*K=oM?7j6;YRk*DVHeM-zxu-R`f|OOXX!z{MNg~W->(1Mw6yh`svdaHuisT~uW3=dOUuDOUQwWGS8q0Uzx!PaT&q_5OTShBA%DCUN7Kgc`fUAsy!k%$-n8gvySx3>dmry=L>m3BxVS!Sx%%i2^*D3GwwD*A?Y&mJS9ks4s%_1xN04{^3_a&ZpYnFy#E2!UEuqcAE1%=;x7GHuc<j$?JjSzM^)hs=Hi_O#+`3-EX0Ix|^!E!@t@o|H(e#7%33Nlt@*z~|)_RXXIjVNRqaaol8g97IGaq_9TmMNLXP-c;prVKVylmW-U#}216*%kWx!gss$E2mef>11aPrT4loZ4}UdRl@d0_{uq)B0R`gC}5UWh+**VIKwjC%5dY|E@(iv~RU#TR9J3_cOJ|YQHbOut4;wrL|Y<eC6eOY#bGJYa`ECH`*~pTdQk-E579AS}WQ|<53`0NYMWt*X#8vz)bBi1+%B-p4ZbEIwi`y;Y#5|JCs1CoujxKM}-!=B7nZCaxTQGR}9nnq35$%x#w~RCT$O5hgNgm{qDL0Jy*Rwt&E8D3Kx$;`cM?^ygRP0dMA2OEG+GtH=<?HpJ^dZZobYZk12&?_B%g;bzA?cMISZ&%5+zK{Ocdjj?0T)8fS0Oy+1ADjiTbzGto5)J^AhW-`n8q(fZO}uKDG&48FcJ{f^vn+Ll^m`Zs+--}js%+`TN(T}Q8H-B*V&ZDXRbAD!0a<b-{EH00&OFOAbgt1LtH>U!Ne4fMx~;TdZ6oz?qRk@-De&a<g|Y9|!7cWzp}B<)QS1O>b@Tf8_eobj;mwAH>-O50fbd+YSnx5ni!xyY+@MN3kv*1uiHRv{+oJG6K1dsj$pI^(p(b)G3g<->C*&_B^>J7@7ZH?<CR@bI4WP`qpBUzM{+zgqu`?rQ1Xz3~AA!H2N1hQ8L<FKyw%kJn+``dxThVT~ZAf3C=r3(tqCmXF?{&h8oMRb$~P3~IGK?Y=yny;_azdz~vMXl%tDU8|SLBGBcN*Q_&I&*}H_@o=Q+^w<QK%usX|ZhiOG!yWC7tE)}`trI;)9WQswcO3wF2YR&HqAk`fPrv95Ye{S(Z_9|OKOx*GwAU}e(iyE6+SzAB>P+wSmkMQCIm#yc>+gRno1K)XeHm6!{-|$J`cp_FPRP=4*0az%(if~q50`cl=~3sny(^!H%qhtu<%~MHsosNLvChe^q{vHO;eo(5h`ajp^YjK=t0)oDo$AnvwY!w@=qOrFsq*LRo*D;?UZ7s?w{x_QwLi!!bPUJk%7eNV>Cn#ALyLp{ZKP&;-b!TKd3VZWm8j@RX_LJq6|wRrF+$6P=d82Zcdv8Pc|jpp`2xN+yn-EPwW52?>xt7%If)L;x?<(CL>2LsH|cSF>8+9s6$g5pMC4p~g^i$Z*IB6J!0%2;pz>v{Bt05Mt@G`A;^g@{1tw)hUateB=}~fmC{HMU_xc<CDrK3QBQLL45~E-D?(uN0t<0`<)+w#fJJrFoM&v1+aco7s%yu&k0{WxSvK^LstXwTxf`oqAQdv>s$5)bnMe*Hra*XfW70dL@_2K#f^?dtQZnW9TtfvUs94dN5+RutJKCIVY+M7)Y#G|)ImGQ5ClqVj(e)D3T=m+d~Y(G9NQr@N3lmgV3-jhWu-B$!t9+x|BY8@z&HsuS-+?Fp_4yS#hU+SXgW_b$a3Xh8Wto<yF7I~oljo_o5>z%KK=R}j+DK|mZM$$T`0McR`QJd&{^guW-bYf{0<lXD>=}8ej$4xR>O+{~A0ix*-PmakhP#N<Ol8e8+arElnS{zz8YH1<qmrqu3%U7@0p!CeQt9KXAPJ2c>hKx$t$}KOnuk|=}kNN?sJ8HZ;A9hU#5>L4eU#^3i2(G{46god%k&zQnYf4#Mu3N$ix#Qpmw;5M&DmDFBofzl4S@+u9`a>NZ4@X??I(@!Yac4<rsm1k+3`cjv)9W|O)Ta_O_(uJd`0c8$^~Myz2g{VJ^&k~VsYz8x-fEmZt*=-8rFE|`l>v8BWllo0Ub8oyqKY0PMUYaOevb>C4N55W&y;DYo`@$$!o~|>r{=2B_E!ki=8VGXq)Dm>BlXqlyBRjwtrm_Vy*@!d*4HbqZ;F{5>dL%s%uoc>E>kqu*X?}q`boOcMhsQ#aBVX=6)DH{u?n5%*-gT){!OnJh$3T_UW4A}LpG~iFW$UvjuM+SzV4=(97g~edbk7?Urpd=zbIAE^5dSo=~y~CZgdCAEb@9ze?6&9(3>+)OQi`a;<Th$pl``_M`@voSod}_6(A2qkx90=M(j9kKD`P(POW>=7Xl980*UJepjkJ~&`%^k-d;el<FwnFD>JPJm1U9O`rK7u)yD4kq|)LdAm|8GiK5q>2`YF?Bgfa~R3wfxOY4HVx9iZmd4jg^!x_X`scbc_)(Ug+t{<k*;CokHt~X2Y)|qjU2o5MMQDtH;m_j|7y<V9fiK+?ZaE|nVR2091s{WRR`jQ45P@GL_`Q(n(yV%B!RGHU!bV?&s&^OYz@08a=(;21!qO?K@NNyUcd#w<i|4KGWz(8H+o+4;xMSX?cqk?ad4Jx+i)?(Kb@Q%io)ybldh=)h@z#1o&zBw)_{9w1~f715K%0_p^15pX1g|C<A>y_H+l;fb%iR0hj$+Gm)!6B&Z%PlWR1s}yb)(TaUKcKNPL8!D7Z<_Y7=2iQFhA9cvGj90_%Iow>SrXnhgBn%AR*|a`dG7<L1da-@N5z<nPr+ITg_gdy(}*8HzNJmCq;QcNasB(3ay&p2ooysZ`{vksS)fQ%joJqB1iOL@fYodiDfO!@fur;*wPAF|zbDC89i^AczS1k=dJZOqZ4$S)ocfCJ`cg$x3qP5vaJl|eTU2X}<ieM0XDM<5EGSHVwWW@9g?63dFLhfkf8CEFJGFGr%Gf9&Ns@Nx`;%pl>WW({L)$ZV4@;6K{gBo@zMOTVeOD+A+m|FOg`o&h_Rc5FvwgG^3%hp`>0<e-{^=x@D%Q*MRVa(K00zKG{^s8AI-A&~jWfk(hJrxd<b7nL7Yx%a>aDX=ltELc<;&+F?3H++qsTeBmZ`o$fkaPZK0gPhBCukgvYY`<mfx@CK;o!)ql9hx1C+HY`c=vV@MV2K{|k^-JA(UET=^CcS)=lnrmf8}6)#`Kz{@t(m+l)q6uk6Ise6@^l=Jkv%U*?}O+?PP+dxnBE62qZiXl@fc8*Cc^Gx%U>S#@qQ?+_tp7zHBP^`E(?%Hu(<|V0o`sw-O^(ys-l^s<+HeMbXnKqsZU*5|Xdp1~D1H({AJuAQSeL$O98-YQ01x%w)is?EczVcMtvGZuDELu5Be*)Ml*#JuQv(w{c?-b&ZvmKpdb;iosBv$jMI$nT8F9oiGYWMf+?9-iUo3MxPky+!*2gNm*T2^?RcL2PNt+`#}=rKJ2l3Fa~9-1TspbHOWG|=EllX-jkXrOH`-G{tg>4(dPa&znj&ZH=zq^{?+&R!G&`5#6Um#R~!qV<-Pe2xzR2jEg9(c9N1IA5*XRm{@%R00xcB&nPZT}n1RteYZ(w!O+A27Qe^&euP5T&QC~S$#Qa-oyE;EcG7vN*T2ZDe?4N^bvV=B?bVxQz!U`Pfqknj{>mhV#q2iqD_(rLcj`d9O62|fiwKu7o~_wDW&ZFdu=>(T0uHaz_a%O1F5L}?00v0GKj|m0A_<h-A%s$nw4DWd1!^SeLxjeYEIj=%X8Ui3BMn#@>NH=UXOHwdanZuH4@BMkxZ#~H!PxOMD<Q6=f!->Mk`$LHBRl!mh{6p{u?Q&4j=D21q7`Jo#gbb%KiBjlurSTw6vb;O2HP?n0@->qE|pvAXr)m$}GP22T8)B@KkQwd%_X~K%lpmhRGXnqV8UAkM5jeVEJl8N^sg0gdYWv>|ZocqT<F;zI`wm5Mt7nd-KW=bzqW3E+EBIT9QsHG}83jJ>I<m0Bway<$Nx0WbX8nbl}}(tD{%@L%&gfyaU2lI-}qK()Y3+@2;VDxCwcb1E=}1h`^m=MaOk6oI(vusjLOHE(i{Eqqkq!wd2G~YV?;Jgw8-DsuiS|qlV=$-y3fgl2&mb<b2DcUKN}!r%|Fsnb%K+0Z^Ak8Fs(_F)FTON-MowEEddLN9_XO)ve{W9VCI3oa4Uw2k@T_t>f9KW<AHHfo(ndMOhX%K$Ts|xb*<|fY)tMg0prdU$20hKY-%f@L#9H8PA`(OACRH=QAQ#q<Won9~5=<!Mc8)T#Z6%@x<t{#sgHC2)t(3+j;|s*Ov8(*R+D(ya9b3$4;YSX#powB)MXmzr}fR0$&XO(n~sMwvPI0OzPqEa_CxA3oakt^|c{55a?DEK-rtDf&D3q?d10>Ist}6wqH0X+)o=skG8V+$$Im|t~x^$CjdWnoW<s8bhEU*z%lk+L4)p<;-lVT1q;mYryV@$c2zA)-+t%w6_B+`^sk%l&~@7&%6gCVa`O2R_y(D{?j*L~LvU660cjrJ2hde#1r>t#NjS74bdbNK-~?aazSlho9cS?ECD3Q5DATd$yGU40J7sg0@wixiBtE)yxh!}Bma2bk3TPc~q=Y(G_SehMPj!{wLBrzU(wR&!ecYbo`<JdKOV$&p0E_iY7$%Uak!4VRU#;k)Q<c^V{n)#I--ob6Px57d-d;$dyHh~!^V=ztUb0sZ{CQG+3J9G=N()tqZT4z>02rY5kKUf%Nybjy&Ze750x*9QE}i<Id%ESF_pkavAFLmywc4T~p<goeMcUVkvhKt`ou?E0R4Z}=LMCTHJCaYM)et97p?OB*mP2lT$3Cc3qXD8YaaxdM#H8`s{UuYDNi&*0J1F->lvO!sHG-3BS-z{EAFubq52wGHTUS5S-vHTT<ilHFeUqLF#eU0`%O@$CRD%*LH=f>3r@274?VdZ;FnYA)SMnWbM(PJ}`cd%JICS~n2gO_aup!DudU9I*dUfY=@Y?~l!;Xx6Nw@u&m7sO|ZF^;?8~k#S;$-tx3j`R64lrGx`04cfX`oh;^`9b%9FJs{RoCCd7$}DHkSJ81D6&A;6%|1J-&<tRM$oc=vBA>M-mP9hXDcY7B}bWg=7Mbv+FD=lmxPH{5hpeP%eU^yVSon78gt!qnsvx2dJBon<=yIKK5oemiiU`B`cIG399p^Gt7`5FLsX#GeFzd@I-nuCA`%=RF#29#WM5HKVIKIgHqfTiv{US9P<kGC8&OoeL>+}K<vc$bg6@g*j`sg5Nif*@=bYz@#}>b|4L($lW6?CaXwo8QBO<e{GC@%Z3Ia?t*DuTXx=m)%&5}EO;T`q>uppVhd)n06oyv%H8p8naqcbX~?*`ys^@|S^#DKC=ufHd^<fZ2Z#$IXZ2Np&Xl}0gv_y-KAfK-oxw{dEc#;RE$i|xt0`l0Mx6e+rguig1@YUxzc$yMP+WIYEkqV1qf+Bp#8+3Ud66Er9g$>I8|fm%6j80@Tn{o}^RLTG9ng#?ATg9V&UWvG(uLvWQr>E2b<Kd0OK((l!>Z7$-X6rYsv58;w3?AAnl`vUgZFi!%$rI7)sx*U#5lvLB*U(Vle;fx6tjo#em7_Zr`E3kwJ2{aA;+vzyLqtHswd2wN|Men_XB?1t<XW7DRAYFFgj#sY$O6P(+^1YY)Ghe=?)3!MsvpR^ZS~X6(BQ*dr(lHH(t6m_cbfO8sKH1@Os5L(6C-04v)t7^_farDu72ms8p`Z-`DG8YN1Q|dq8d9XTvFjDDsBPVsi(c`K5g=_ZVTQWGEuH~b_d*fdg&y#&16X<VPxS&RT9b{V52ZNNcj-F=HKhik=L{F%W52;h+hl?Szn=X;fK7)l5`q%fS3m%MGicaz%Wu~DW}Pj-tfb>CZQD)?^O#WBoykCv;W!~>{<^DF9Pk{0cROL}BQE;H*Xkfp8!}gvrj%)bpEoA!$?`YF0P%Z!Ep$!{NUT%JD200ffytcO?KaRZ;80-Uu-@`|C{C~i^$$sg`~v`;fjW8?QtdBl0;ngDwe%Ejhmq!Xqm>Mw>d8u=10`wkk%z23e_pqn;~WX3#m?G0={D5}MaTXC13jh<@C8tG($0q_545Mjes0lT0I1^VFDfv;pj<dJ^k`KYa1v%y3lv@fg)_Lv@dp|Mhk(GOjPk|>D4K<;nfx%hjzi0zJwqoQ2r_bJ`l~%V*%vM-a7*BL>2U5zJJUMR@!NqM$%Z4QJyg7I;lP0XX|5>HR4|D~26k?L6t|@&i=#$=gKk7+`Mf_xV}-ssX;-}@srmh&rUmM(4*J+Cio<-o;?S2f7Pc@2ANAZ+DYs724VMkDMp3=O8uX#Y9~7gR`q69rylbsM-ZgKJI?Z2KXt9IO!vei6L?}t1R{Ce0BJr?EfdGuaUTI_aWkWmy1JO<!m+93ADoO}JQ=bHcAGkv#c~0wekUI>~gzVL!;=M0R$KeLfr&fJO@)JA#=EAu^=PuYzBu-lD-mu@ctS}M$uL9>Q?w+HUAWY|J1|CZ?2mghFb=`FiRs*G%#s??h`SF9iSCtLvz3<)da3kk8XXYlU4ZQ22=g4B}dAahQhtrd1nw<<@LM6-CK;&O_408-VG1XWf*+blhp{vn=$Isp%G8>hord+yF1)6vazE@D_aUTB5KWwnIw2I;b=%qzTP<u2p3dr8#rO+^Z6^s;DA_E$nO2APK0{0VZjbe(;s$<cl>a*1Na{dKtRpD_*7}kNsp*Lt%&TqAuX*Y<VExX<1NGe<uR%t**MFK?6r#YBE>jUCm2;IcsaezEl@B?Tz$<SI7$Opf*v%fg8Ze;P%pzmswESasrq!|=xTJq#@BQjmu;KZt`g?BR+v#7KUC|?yf^7^-XxoIUrSc%2TGpR%cC~fx;tSrn82at3(zhBpIJ((o&BqJMKU>z?nvFO{YUhIwDdr4L!fT!0#IdGlhJbf~rhi>}%*lCKVFZ*(tRub9X1J~-&mv<wg@%q4-jr<#=>R;nnr@Zw8L?Ot#`BEz{Vbgk4ILqE66))@u5?jMrL?oRGu*l(J-o?h@@xs#7YS(`l+53edL&|@d)P@Upal;%uFn+&j(9oQ<{+A+7lo|_um(~K1;!PrGqp?sYcRX^pKvd!R=}pu74=#2Epm^c_z)rZKPD{b>5BRMImPJwK57l0NO^-MzKF?o!p0IRrbd|m2aq!_*R+Ye+Y|{-INNwZ$r_$1n|D_CQuP@m1TKx~TMXVm}64>B|SvffaOM`-G{^3sx0sxwSRp?wgaL)B3@>mdFScfB{#pbA}pv><_Q7b$Fcv5ssGF)lrG+sY@jkA4b=a%GQQz5O7Yoqhi6iYf*TK4mN00CQz{h@bR;tj&^)m@?=d2Sbm3;nV<@n+I1;djTsHc`C2{soo1o}kP+_$nrP77xHt;mj@h4k!%bL!0{|k;s;4;rocYxs75VVWtefhinG8M?nA09n@A6QdJD-kbw1@#@9gA@zCH@x{;kf0bUA?3_50d5!nP=?!Lo2p`^VPGY2Dem_D^7rv4b6po6P)giI})Ni=Cm5FoREnCR<X#xPu##22UR$^l6qVUlMUdLf(v+bBdoU+wddv(k2f$C-62>|O0*4r+s%J%563VN#coV&8={Tr-y$Ic0tTM6m@lGbyS9*458}yG*M>cm3VLT;6n4i^v1=19B~sd4ios`2{<N2l+Q)16#zqfpTL;BUpdMk1#SujyocC*n7JoHhy%-Pr7*)JB&H~fSy_=&OkH|K#0hkvL#4Qn~VU+_pT)52C?&$74$<|eCP`C%U&c&J)eOd#_LC>DBFLI-Un)>&t9lBGwN0S2}Kw@3+;z5_|UxGK*S~hCREYc&@ARc6iS*MKNxbjQq%EKli5<r=O&f-ICviPNcICn3@+ATi;@B+EV<EPnswM@0E$p}cb?o3gBQg$#JDko;An<BSc$&9T&kB78SPG*1})VH6B5YMYSX5LWZ}yR1`QyXUfQ{LXhLw;c_;mp>hy+bFHbsaAV8rdv1|=6jq~r9^-wKx(2ji%P(#(7iWlB%1Wwf=2zaWyhWGmAmkL~O@c%HYS*|8SQAtEeV5ZeWuk?p7<P|}#Pe@LTsYU4yL*NMv-<ty9Q5od;8x%;Fhn{$WQ4#r|k`=<1iDow;9t2@vLOsTQ7~r}a5H=GHyAKWnN_)_cLALf~^8+N8@(1lf%Usg3rw~Q->=yFz6RF!&xc>Nj<kIl|&}g)CK5?H8Pday!yiZ}^jH@7?x@(M_q*LAyKC+Tgx<R*3AF66vK_J4~cnuEfkVbEC^@VznU?eoWY98;9bzgJPX${Yv&yM_0E0#YzUr!NAFPPP<H13bLIGv(e07~Fymu#{(R4t3$^>O#1$`Rw-@Tu#BL^=RqeA=g!lX1LrByElcHw(`P=%RRh+Ln5C0VGFwpxHhEkmL3tnbWC2X!ofrn{(SukpMswLDJWEutPo8z$c(6!m;b-klo8+tv0ir+JQGz64Kr0E=-|IIBY>JdTG{uyd-3Y56uGYM!kgi`J|~JBZv}EiTdkxOb|w>yW3rOy+;uOe-L6oriRYfNFzJtalE`u4o?`O`F}I}*Qq&OdE!f+%JfJhw<c++BYywG18^+Sw!Mp|0zuPwfcH{Ue9-{E`Nzn$z&c`|R@b83O8>MQ#cDqCT?+r%|2W$)K=(ocq~@;|3D>nt;po0Szx0P7Uf_oMV!ur8KtEpl)DORLHUMqV4!le6@oDO|l2-d41Aa5A8rql7iB1odr6Ge4+5_99uC75co`3wiA$~5pij{t3bg6V9oosYBACQS;!7G&0T)WJdXHl=%Iykj+(@_z@-*590=V6EwpJ1KQB}(C*w$j7vL5dnZDw^}GBDiPwT6e)zDRdN<zVU7zzk&4ySQ{~!U7)R6h*zK5<%OY#P#Hv_{s}_0b$QenT6$3mSSCF}9q@@8+0I0;4pXH2ea$CMe%LI?wPLlh0O+ZrtNApg1zo{}4Mjojho%L&0a-{EAblmH#QI4B<z1?c#tz6eszW^#U%W^$c-_s&Z){XmG!V)4_CF?)PH6rq=@5XV<HQ7OVLR&oaiT<POV3(c1vH|yj{!Cu&Q<AX4Y5spxi=pyQ_k)P(UnCGyNMXGTtHH$E1g$zODyZ|CtG9l&>-cFD5DDICXgI#68-p8=nS_$U8U0V(aoLfr`dqbTI?Qa$gr5`ML#%{yPOrHUySfU<pVs2c;^l|4Y9c~$S8l%gd$Y`d;L!X-VYw3G29ui8441f2;8@j$Z)KJotV#8zkSkwfi5eKnrj?qN}C*j<xLKtZNa0ww+-ulpw*%X^lihmf~5xSPlvz?d4>g}z*OT(F}2XLKHL-xS#-D9CXGzeaD4Es3-x4ksJyus4+j1WvHfJZDgw1}jI#4gLe#b3$tuf5uylX+0zZNnp!iPV{U-$7FI`<70{cCkSYUHnc~%u&d~m_&;YDbr(zx(XCq)5ufoai4aGkX*Hhq`{?spLb#F9}olNePW>Xlp_)UufX6$#BU`-!|y*PKT;<JnCbABY-!?>mAHI`Ib%u3vbkP1+zz{jf#*h=ScRP%X#!^7v;9s?Pw!D1WWT=@5lHDe}(DFLv7-(G2|4NTM<5C@+BGZt}EXO3;toh)=vS!7IJIz_(~|c!9kH3OWqvYW7c-$vt{aydh!mmw_Vjkj>Zl`Qz?0@I|0x&bNQYB&9{U`|eMM&C$mB)7?UgyZ{wOWX>;2Td(|=R)}fEV6^vef<ua!U!^dTyFbyMSJ3XDJ)J5q5SL|f?rSpVeJp^jh=9Qipn^rHwCGsJH0WAX>J55`-tu;;bSrhjFuHscE>9lmAkB0^3!IuB1zvMc11%@e+NZrYFr}y5-8@QUwnt90!9gRRn5NW|r_Or2`apPOkC5Dz7NoicZRiW6hdOHnPhHO)ruB=s^^-FqWSE=$99>tITp(%#U6yKLDB#hZg+c|(M@RMd<eJ{iw4SBoj&a;J^pKD;Z3G~Jt;0-ZgP^)8*R%m`DC%nCA?@hLVdie1&VYac6q%g~rb=7s@;}f@so+Bm4Amq%>x<tFd|jw;EC>Xiam{82kGt>nwU0pvy_zh!8i`WH5`a|x$)E>;1I`Yl$o*|6h~MVD0^;PaFIGKla#7b&hq=@dr=myxJTH*aJ0seZJqdL-H|rjF^;oS$QwPNW+sPca^Yr-9Y(*qBw2cy+Sdr2pW^GZh8nb>vuD@^0p4R1ZCebh$UiK9|-3wUGqe>wzr}J`Q`)heIabnSPLwf=|;*<^w@t_agkx`crvLe1V#juvIgzP2^DTt%Li-WGFcE4F-8|MW$S8*%M)X=Yt>XykDOSrt@Ct3ru?Q|T^aBV<T0eGUNyg!?j1_iTNcwl>v*s*%DwYon>lQ_Q|VM8abC<<JNc4Hlbv%+IKpO2eGPVRQlq@VLfEA6G8Qf9c}PkwB{PO~03)Mu@)f8pfvEUb8sRj17YBjQ11-Y%g6Q8WFlmxki1QNs=E6A?!tlzbu;U+A1$_V|DB?M-iO(jl*KPyX0BfIVn>J{e<L%<%P!?Ns*Pi+d5ND}IuwDA4%FBU1pyEp&6D7YE?A%nl+1f5t-kdD`n>;7Zi})%<KKXL`&lkbRhAdY@FA(6ADXqn_8hKwJR==d_N$tW*X&(|bEEupvm57b(FFb-1HYSfadNEz&ZWhtvzu6H*Wb$E}%`@LPC89VUjno0Ya^EV*Je7wnkvhUi_Z9wG~rn!94?{TW0WkQ}4>+1MbND7HXRte}Kvk8b8~Flsa1nY58liR|R11%x=rYN(m2U1|brckyNT1m{q^5H-*}+i^MM?1l&n#!o0;t0VS=hWC-`A=c4LEjGGn4iU<^eXMQBV9gOi#RF*(;v^ur3-u_crWX&LOF{3Ag$jAq9ai3>Ghu$oMuG$GRzIjEx}FQq7)6oTq)sRh@WcEH*{QY@bT>4J^Jd|kiUDc_cfjw9CO0Jr1q?8RHMiX*8cNm`3ZhJ_sB4Vd4!4dXXQz18kAdJnE~?SZ_^>wLNag8wM8^p%QPptdaNQzcNTy1N@1B|g-z-b9GWQ1JF;uZ3Ifb&?#!K{)$P6w$O%JLY)6u?Uog^p$*Mc&HFHMc=_V4GwM#6R_vYQ;QSR<%BI*yTUS^}jo+-^T9tghfNLHN01CH?Qk*>8o<le%oMCI6y^u6(X|cH7N)q9kDISz)%5Fy#b0k3{HuG)pnTfzcE%3Pl1WM)*nPRz3cDU?z&>5!rWtcf9*X3g@dy+Ccbd3x4I6!FQg>i_OIhKt(af?*pp`>IMIHrO7}{kZ+&+;%R7g2Qz@4IK>Dk`Xg;PUOaSqZxA#jAUYJzpAkqyB<gI9#h(O_g4EctTc5I`R4n{cUQWoY`d@rHrxjKE{xou0wGeVq{};Mi-r8=Xk-h1!=Y4audN9CH@Lg1}S+WsDu-(`eK8)C50|G3JBb|iz{0H@;wSw=!u`UXxf>rD^TBGjq2AUi@1f%oyXj*7_@u#=T%5nWVCBU^M9({NJhBfx1s3$LXlU>Ju4Z=R?T#Z6#nWGvVLdsP*jXaoJvehW5@d=>C>s&0lO8AsvKo-U7wCE8P$>*T543Go%w_slSYI^H{OdVEenpn_+Mkug}jd#&3o@6EO+;sW=glY}Qi{=dUobYd<Tlo0CCW5k?cC83lW<X_g9d_{>+i(M`#ajo^qF;`u%l&pxCWF-bqTkirVdZGJBdySsBQV{@u#q5q(7$ChZc|a!r*#m>n>QQ@Ks2{ehe0?uL#m$=@^On1I;r)Mhe+go)sT1Uy@oD&;t;TmHp4snDzy?{zeokL^|0dAZK(evPO}Y`_L}pw+ow<?wO_P8p}WmY`z&r-5LhB<1TjYB*pQWf@;HuCbS5yq*YPnRk!(BUGdvUDIRuLrM1TJjnH7!%K2wmWC~=(wz^6lUN9`4nVqzme=e&}-ed4&~+oA`l{3g!`i-<70g6g&X-j=bQ=Wxb8Ko8i2ztRHlJr|w5#|lwsg}?;JWt$cKet1|l=Zj*i(42JwfwkgBo}vXYqe9doM}_0_zW&e|Dh+#DD8P0}9BU*<l)N~nbtjBKoda;$Du_#F=|SeO`2;Cz*5>|)Bw24VQ64jq%*AWt(*fgWqfKE|;Yb`3&k~b=H;w2hj_G^aE2u&;y$>BOicwRF;~n`XOR74{L%8jYioq2BeZzdaKfOecSMM0nMPy#v`~zwhg~#%QMc3oX9#z?A`q7Z-yn{}v8862eZrQ2E)QW&Kz>w*C<Nfdf=FMgj@QmoHCSSgq=)qsUi6joQs?1av>ub{>U>zL6c1cX58W)sUQ9kww3p~y84fv7^ocwFkfUs?p)HS^mAkh{$XcL&AM^z6{K%E%K*G+gg;0M$ete)~<A`8L?jTA1e6e;|{LY7jU@@W~(dsM31fdEDtJn4HLg!mW}mh=xDrhfK+Q?$^To8aS=7&UuD+jdEW03fvZ?F4)3+=8c2{m6QVhG+xQz)RN!jziE3P&p!9Vv(5fsI~=sxl0bMaP!%M>~!5TogT!ya9lYx&WoB4T`#S$^XTY_RDYY@IM3zNeI)9qC+!R?6v68bcHjHLuZ-f97Jrgjk-9b<5oyY|*ltj&@$hW?r18OcCNxm!W8a$1S#PuLwV>r2rVG9q>z!4C+;qt9DO6X=gwc`Y?OTS3_?i>q*q_q1TiAwtxgbg)C;`oOv9(?wOOvEPv*7cccMpbu&A><2X9IFT77SPF_w=FVV0OlXh)&aMTa`EY<UjAe!*Ez;rtNZneFLcH#m|7FHp=DZhrs^6@1CAychX%cHuHLN9m9OMAI8tOpkNr_ZTIa_)Jz-a;;VM3>+}t_Z5q~-mHDzH0k1dwIM2HSn$%WW#odQPUAKn?)E=8T?o4aSBC0^f`wUcpy0!EnXJAKlj65G`{>=um=^k4wR;?k{xJyU5yZz_rch>|W5lB&Ia>T=_j^EC)Nsk{<%K8B0foBRftZ<VuVog+WEHdE3a3lmO#;lSo|H7cgeW-z8q&&wsS8s=>K9{xj$NjZ%=D~a@7rw?x7@!_wI{H56*^z5B`zzsk7p}ns4eX$P9V6h7?PcvCM_5u$u_0Aj2SZpdD}okMWW>j4NI$n4oy`rkA67c%zhu0pb%E0fE>9VBNSn}?L2J3CcJXq>#-v%Hnb#xCgcOGuWcCc2@VuZAY^|&J#~MuWz2aiQAr_a1d~?_hu?BokZw>)F-IC{rFWhWfK+Vi?zs~Jb#43k#L=RiJ0`r69xBVb$-Conw>9ACiak=bsp#_NP=|~e*GobJhQ`Fxd0&gQMpdly=N1+6~$q!)vN1s*O?w96pznz=`TJJJtHiPB{!^AEHJzLOi!Sx<I4>&77YW*9AG!s(cxB}28ETd*W8c3>9G}7rUc4KC+ewICWlB|i-m#cvu-WtBVp$i}sK?uA_N)M}T(qOm;_szW=!o2sg^4kaL07h-^clF~a$m;{ud(N)i#Y!G*PLiXzq8&l@i?iOn9tJOTs)}gn#2m!c_yW^WN~SO!AlqJoV}E`d+e!l-9;MWK4Dm>%1}AWfJOx7(OcYVO)-Pl=M2-4801=#(lCRb#$1vt#2vB{w7XglV74x5u8vrMHffnn(q}ZuLN*u0(o@i6QHeTm;=w{wUODLcfHLZ=xucp67h6FsEX$EW?fI>3(4*<8<biwj)IA=NXm4MLMF(thWDdr#AQ1erBvSV->on#N!Ns#@E0t}nL9V`^=rxpMuHShaFLgKaAaT?0T@v|d}Xm@wp41|Rzl1kWr`*Z4U(N_XDz?|Wz#JWArN%XYmgJ4hZ*uq0Fmic7~1!hE|pSk7;zRjW@#rins5DBvXhTR#*M{QtZ>uzo0lwBW$7kq7Zyo;WV0!4?*ri>40@5Xu%6B|JQlpF(5^ePZuuz;&8yTwR|XdECx|MlvogMbSy9L-#G_UYiDz)o@Go&l=E@~F}D{qBFzOhPYD9LVpVwta`Y%6g1oYZrR+r9VX@3^^*<i4n(fX<zoIr(Fd?7bY>ZjvtyQf3wrm&8_hEhN;r-(?=`TEN8A6>|mBo*mO|v%8#*?uER+aQFV6A@XdsTMqSZrY<L`Q6jYMc^5gamk!Zo|oyk0$=9Da?SF>gbj>Q<ZsV}dze5Q1p00ILCU^S09I+(bW(Ke#?PnrR*9RBwHIwy!ZC{mFO)$2jYy;s<sRygc*&V^$PDxs6+OK~idq9p;fFkU>Y4k&svyt1>TV`*O(=&w->{pGa|{z)M%&zNj&VTlm_Fr+OYhto3n3m{m{M=nUa<2-ol{vohag667IyaA4YP4-!rf;~c;sC3dGz2wbPFVOs<eIH*>M7JgBvPsH)bG6$ceqcjc&!a<u1Uwy$-Pm+ET+sN`|M_UikiVK?NF0;$(Y@?#bB?DcJ$TP6bERKLulch+HHwA99}T@@Q(*I`ZQp6I&@`;(zc7lx8Rh4X1C0Lqkex@-kX;|Lk;y3<9+a$NJQkmymYbC`7RHkf<(H%C!Y^~<PZ`+_oxZulhqL@xmx7$bIKb(voqO-a8Uedw#+IQ8jpv}7%r`f4yja*|S-FtUt{Wz%)C7Xxaqk?%E-sX8U-=siplZsi4U^BJhltC=!$B=;B6u*i0fIyOg-a?uUJD4o1^n>(u?siDA>w*$-5Q6Q?UC*wtJ4I`5$JFpPB<h|hJ?`ne|mzg_;KPi^ZrnKDicr;lLGl7fRF2G=YyPeo?XeKiUScRzaId}Z7;kaLE6S)oH_=g*nnlavMhNl!*74LVr$#OAIO32B7ZPLDm)CO09^B|SU{Tmh;P}}*b9^~oH}{$3ftI_Kz$?Ih@ld&(Mgu6Uhb;h92A>m)kNI9oV*NIJfQB(%Hho%7mLpXaCs%7&M{~8SndLgS_{e~i2xHGU^vA)KIgJCusWFzf}O@x9`jTQ6#Yo@pB(M*(mp_fh{|MsISPhzsKGH#JKLrjCC9xHhF{cFwAdC>oApzZ73{kq;plE*ubh>Ghbf2x0X`UzP!Pyd@qH`bL=V{QNN12z;|`fv^CFMj$JITSj?QsP(!bkHH#%qt<_rU8k_4(otz+kmos%u>`~n;UgY;t=SO;6YFCe2F=UV+N9TkALl*)mIRJ%8Wn3qrUiw6cC%m`_pljQLM)Kuu<>Wb2Uu@cK3DbTjtj~8CG`~GX4dtC00Bs!G_teQUncCaZ85ar&FD@_~AV|qA6^Lj{()vZ$6PFd00Qim*ee`tt@9@vx)iSc=VEHxZHa1Ab@a)8<ho7zcTf4=PAnh!|O9DDKgq#ZE&(JG`T7TE(CUib>VpJR!wjUn&R=;`O{aiRc41DlPw<FX2U5dESLP1)EynOJ+~!3@A{lviHo?TiQj<c0e|Hv2<Kn-rQBcoS;!_Q_PJ^zF3~tDp60|M&J|C#QGrmNfC1ReY{5(VnB)3yDW3L!q;|K#0nB|Ey`&Al9o{+f2_DA`1YM+QE~bkeFy~K;_*Zp29w1yu>EcKIk>Sb-0!Kq@f%Hz4f>X`l=gDXU!JJLk5y}_9oW|K%IOw_C7wVk9qNSw!2~)+DCW^fTs1CR_E1T4d{wn&n{QB9099tMlpS%1G-{2$NnA1vjgEB?tXTo&XxzSvD#YblOIn=A}C=t8|QfJzg{&EPm~y?`W7ULY#+k?S08x1&xGoaw(EGIF({;%5CpFxEGR(8vD)|%sJNR`_-u%BYaQR-3WpaKFt#nB-No(Wfr`Y`o^r#U%`OmXShPQWICUofk+HO#Fwij1MS=YTpPR4_TFvN&W1>h^GdP>92#?7elTYJxULTQ{lb-e~5C<}aGfaqS706Oi`=x0x(<z3{^giF$iM1I1JspGGyJ-Qds~=JtG7Wp+F*IW*z4h2{wrvA7m@?yN=e9|pP$FT>rR6chPbP`gTEG7M4XZqy5BZ>!aFMX{q=+)HYT*$fh3>!Q0mlr?O#G*aedV~Q5sDfaa$RXT+`H*#g*My;5wX}YOaoeYcDxRihFk$IBmnQ5vTwX-JrS$jscldJ;R;cW=}wZ13DUrVMq9dS&Y&v%P+YQp`lICyBx`y~TFJWf4ZrLt+2;;B5ghA@Du45M>M_6NHSE%Iu!c2`eqCgWQJ^3Y3xejaVL1D+;+03nu=dHc=+86LW4mk%P9H8m;9wvmpWk?>G+$`rbd^%Ow}KwRx*jQ-e(YinWkiwu=d^mG2Mt-HoQZoSIZR6P^vHvd(2D6hrmpUrr!IzY&{gc1jD3^aob)%J*b#2YE(!Y3<3A1#x76%d-j5)U<d%*;KL3ecb9#VG!VUO(!!&BZ9{969bI-ytHgl2DEKjJi22;z1mBSn#mqi<<%p<0QB^3ibAd}26uAz4k>kit)%Nfi-p?lP@u-vlbSW5_zn2PZ_)5}6>!Z87OKY#T(THY30lytbwSlxH<RpCDNG)pjtgxnDa@0%nvzj$n#84=J90Qm%;3s20v+zLU?6$oeRo8*Ivbz@)0QFO2vEXV*^;P1w&0Z=U%B@oswdC6u&+XjvRsX^RY?s?-4MI$dp`M`PV(-RB744J1h3~ge^I*;PD+L9mkBqef`ClwPCH1D*<#)rmK$RM6wVggjUOD&Hh15&Bkv4X4#6#n;q9{@i+hRINo_u9^acEyOBxziYJ+F%i6jyQ7#-b|LTMiZzO#hNJ@bQ3nCIxt8MMH?9sCh7E&%JZA!uNZ!YL)04_LDEr7{%5k`d^r^?+R)#DD#M<H&5|V0^B%%7jJZJ0;eMr2cJ&Aih)h2LcR*`)#fx?$=#4OD{4g0{GQ!r)!@wwO`!DiN5Hgm4qQfxv!7&jaL32^qTWNE#Z3_oS<!klMFhqDw!#w+j1lVE{ot<xLfK8lT_7L2c`DXtb<OTfy<BP^63yLN^)a<tbDf8TnbKGEUF*z1fZpmiXfjz)LHXJ3>XN+lHd;yZ7<5C6C867hKruCHT_Bv4&Ps52x>Zk^vv7z{$9K|H&90e!Ak=9H2q{EKE*=+>_3UYO`D2QkEh57~$&w|xrEk@eAqt=3I_EN{BgqQ9ri6!G9Kl0c!LxI~(hVY`PGxRHnlH!<T)SrbeXqsZIMiNVzy<*ls7S4_?q<aLqETG%xE6U17b&E@2Fi6lD(hr3~^Mr;kf)Y+j9`$)aGf0g<dyssR@C?m1VjH_QbV;43;kjq!v%_Zghi{UeKXiRxZJf_!B>d(=PG*|vbxXPAz+z)4bh5-J-+3|fo%FDnloI(jLoVpu&gYxH0auA72Pkqxo3DLFq4tC4#E3DbQNZBCt)zaB&F*}!MK~jAJIyu>6CnbV&wMep*^{<jU+qA7#+?G+Ymts1Of$W-+4}<Od^CkTUVvO^f8)&%>!Ae&jDvOmC-so%TX>L9&ml_>x<$^H-{Xi$BFJtha+GW%;{!}z8G#6cXAWkvx3zHfcg&F?G9E6px8UYKW_|G{mkYs6pR3brq=M|5n+f2RHa%Doo?=MZ@H0}1Up<i^jIvO#!)Ej7qjd?TIMid&!!qgDH;F+xv`+D0k8g);UaT*-L(li<HbmM+XZt;tC(7qw>_b0W9CYEcMHn|fQq}!=bK4FLs1~&>l5P%28%$(QrF3BDe<xomAi6gX@ip#!fy1R1$^B}2Z!lUIs+6Y*WGGmo<#v%boj3$qIFP(a1r8A)zWCTsj2tY7px9H3`Zur!H$d_$D(4l7ReFdXEQe(bljxGLW&9D2#(VGmwOdPPD$X#gJ_w6EAF2-?Rx|^fDYBiseO;k3v^5|0luRj4s8oSW!ZLIC%(NpOQ}FL&A03@;M*!0nOWJ+$&O!hQ%Yxk;t8Put;bd=LgEf2PBf=_oJQbNY16Ns5&#AVl7N+~Up4sqmu)|3Od3w1fGdoq4I0N^uuj1jB9U{{`%ht3Vt}ZEvm(rjG<hQuMXNRnO_Vklpn+adCn@5<Lz6XjG5(zTTv<*e_maC?j^1@8pA8%QPEe3HHUFZ6fzQievry$L%&Bue1`~D0q*lG7f>lF8a*s$R^15;$>xab*{H%w%NuzkLpt{cRcXPOiICkn;^$Xh%iAZ_bCU#<OH)#1(<tDd&llMolh8e#&}M09{^Z1+x&hLW}I%lcrP8fGT$ThtI?G2W+|>xExqs1|^5v5PRtd0cROnQmz!2RL26cZ3;O2aHe!l>j<8aWR?xrdWbF@5NSm4BH=jrN=`g0QE{r=V&rb63K=V>^%6ljL?^8anP;vqigZcs!0wrn<5t8fki@%J6D6NZad%M=p1j2Zo-5W=ozdzrn^yQmS`s32d4uRYW0qo5t4@&8&k$RL!%0|%cQr?CIYy)qMU77IBgw3fEB90C-fRHvX7rGL^KX!jDU9gRy!`>Yo1)oFRj`kh?yZ6zy_)cl}u~8|9!p+3npwJW;vtez!Q^s50f><61g3s-Ih}c&%JZ{VTS-c`tXF99>yLAZFlmQm@?%OWKp#3Ke3{*>|4EK4jyysNNBgoAo1)_#WvQL+dTK{(E^YePt48Z$MbCUQA{-g!mTO%vsLx<7_s}?nYnJarII58kS%%qU9%TliF*ef@j3tgV3Le=_u2v+IjjfUyrp&spQ$G|jI~39uEpLzXN0ry#|qk(N*UOe6g#}_F;g{2<zWW=y6U%WnFiz*2FpjJ*eFEN7Iiytr(_X;lxW(1M$^DR1-!$v2#b>NJh4QcZY&ZEfAs`0udwWY#B;E!!0x&~Gu2g(8}Jxafqy<(X-!zm!@T34!8VKv!1RYRk3LhpHt7Apwi6vn^szSP?eNlUTkw7wI69KBa8w43>)3-%1p^SaTSQ3=LabiJPPKoF##Wyzn1St2`zx%2-A{*z;fWt61XB}K=P92bBC*vb8(>4};}H|8fM#fXr+*kDCbz*#z_J_Y$W)e9892p+vjT7)lTPSELPE(V7RK>msC*wj_!-9GuyUT7FCOim-3%bN<)U5e;u=H9K5WMVnn{rkws{P9Kvt{^fXs4fr2`tYNA+Ty@x6VFxvAVy@!Yr1s9gY04uPDrjS>GlEg=3e+(9+KGwdWUPdZE3u$^HP9(0s1p9t+nC5rqXl@elZ1%E2VOiu8pZm1$j=HC?iDhAjFig73V0z_atyBj?B0LwVv0p`$?B7`gX>)9f#FuWCSz-c5)2)sIcm>M?^FtJSQnn#@v(=Hgk7TkQ*1cX2R9|yj3M3Nz}5e<*TwxyDRQ-tuOl=TUnFy6JCh2HwL5G3HELb77V*K^h&VD7kX+`A7)GbV6AkceueuMlu9c&-s^fej(ocq+%ed6H{XH93eq5OT<e`dBlHBi2sSez&cu*Z56JwVu%YA*BeLu4bH!8hhK;A-)_H7p_;ECi>lUbh-e8H~TIeU?`87zRSe865<PLBLg|!j(5|z@ruV6ZqjeQHY6Ghe<3}|C4;3V%iZ(y?o%gR(tI<Ip&si<=G+atquUcDe>=|&@?ra-u`?U5#n3H&UZ!>U{o!7Vi|T6W#nSAUhMnVV-#IlrP%bC0=Rrk7!}H!(x0_7x^WX!~@pyhmVVUNn<H$s$LuTfc(SgF~XW?{}89nnga}L^le2fz^I>NxR7RN082S65kIX^LK0v9_PG4A}|Z+~s;Hr(6Nu8(LBKLUVbG2trC3TiTs%T=lJ<yJJbJj@&Cwor5euRS(zWU1~js-E$F8J)Dh8Oi1xTTk`k5|fvEQYEzyBD>%QQunhaD0siF@q&B}M>bi5Ct7ed)Fk+nae1{6wV9WB*Zc~4bTjNy)0+-IXNayaK5DYSowHO^osccwSY;^;Z_cJ=aXmyTPq$$TQ?>y(H<=@kQ1rGih$&d6LZd@WmB%d5CO(T0D_07hh%<QL0qyjdV#T7PEr1(6Q#?LHbkDQE9E-+Yz-2T~0Kp#f({FZXg)Yg>vRFSeEJqUCmYFIXzn@$eG#@qoR}Q^kx}FS0A18wbZC4yNU$X9VR@g)rYzorl_x+7GO`7S+yn%4{;Ysz=!y<b2A5CjO(Om17;-TB61q4d;L|%`e<MpfrgIP62R}*5lXPAG<DPy(qc!RM$qLMURH@Zz2>Fh?1)NEM-$NJX)44T=7d`b${idhbn+ru*!gBsY35mwH*RemNUd)htB*`q$U?*Iu(vrYaACiJx7b#TDf{%{|nHPuxNmUN`&MaFy&IEG=z;rSJV!U6h8`I7qLJ`u)^Jye}oA<~8C1L^ukdg<|(4NeKi!jJb9)~xV?01?hf!^{B0=C7g5peAC0J*-Uqxf~;o*X&IXfcx*Bf@TNX{|@=gmm{HUq+7u(p^@pS4c~~@q-bgLHp7yiq^Ez2hNKt{D$2lK@{k3_!bkdziE623_Dr9ggm~Bd@Br>=ep?zR5muLn6EL|Y0==>i#&`T$hM8_lLxp(R&pA=d;=@LQ_#F1WFl=6jBD(_Kc*Af~LnLJ3amW&j@x)*NK+ct!lvOyxdex2Zl<9rh@@c^liyw}s7<aIth3;tn;5j+qBm_kLMN7<;sMBH+akzY&XULgOuYTumNA1H0_aD&eWq_keU$Exmtu^N-aDS0y*0_6$h99F>@{DGJ3u6Im;ze}Vx<eI_Ia+25dLyzoGN>QOrl9ac^3el2u=O#yT=87T^R>8<k#yRB@C$Juv^+|-N+vcQAb?qYwd^;Z88#C+|F(ZXA@^jmH<4mxKKfc2-K;=K?-&~|0KI`Lj<0+t@$&J;VvRZwR*>hNfhlBOv7A4#fPW^P!Fa_8hp|l&CJGu)hTYSrXYgy3QTvJ7r2h<g+~Mj#v4nSPoK7<=GCbHvcN=PrYWK?&TzsnyTRqxUkZ#kqbMQBwdx*1s)ZQ>NZJ|&h;C#4856}gFp7#`y?fEz3k8o<jlRgJXeb}_&ax!rm2Y>#XBRwP)Rv=*W{OL&yTljit@^jYAMni#@o{RVZ%1F=<oH3c|-a8Y*nM;ch>(EF&QWUdU4-GE|UEbao%u4x9OO^pre8X&Lkv;%HL}Oa3tNQ<r&vxsmvG0U1UJ_sp_zf!mqK6!`9I8KDO8Ag_d3atLxxrGxut%{KDigfGZ8Ist$Q7owskHa*yQlh*l-7gQ*;wnbBQ+G$AOM@cJgt5DDWRy*!3bdHW-p3SvDgShglKf;BcDWfM3cAwaDteN0ro#E4vQCGTs~s8Kz5ZBN+zlzeuPKzAs6W)M}oWNv0B!aGBEEMTrnUBBP>6pMsu`({%8y*ZYTlZT}48}OoL*j5}lcGhAG)gs6Iba6<4_0x*<i_h;#Xka}n2<ar~ArD8UMgQvAx|V%~)(MkCHR$7&$s5dY^6YCwa_<yH6ojE|qF#Vg+aq-}A!=-4ZmlQUeIgDUE7Y=5GIzjNLR95~2HK*a0Vm|MgJgyq3QQ9MFy^T=d?oYUfM<}s<-LVEuklyiG>9`7D0av*KkWg~AjLo6<)ztGH02VyAon_p!E6XJZxx;$Q-54?Ldd~J)zyqNb`4}A{C1TG7XASrO6=B{aLo)_yM>VAgTUp)k@=~fI~c>ecTY^)t>T+E%`yqJ+_1V1vgQ?!Oq$axI)bU@l0>w79Geqmlb0WYmX^hEY!H(*gHN_OOkY2S(MH>!nqoar<weqXoLJ+S-;?uXgP>^vK>MyZb-8vk!*)*puV5G#25WGLry=I8K(^dLCMqSi;kh^Pf5t)8WVS005EJ-H)b#ABA@4Bv+wR*nRYRQQ1w`J^2R5+hu4Smu{&31UZahS302w$!@=Xcl0T<_s*PTpcLDe1vtmPv!t%SAenDlYIoBXJ!d=_~tK%N#w3O0^fOtoo~!$U@_8yZW)$6ho_p3aj&*dg8N3rHN$6<faNuFuzLT`HVM9U1kemKq~@#ZT)yC8P}y|EtntcC%`5hZ$;DRC=P+9bP=*mU`NR21oO0xjiSBqVDF&HP%W}CfcgwW8KJ4~0&m>Hf4e14z>^uQP623kC`@FPZ2k+^|;{ImD{Xfuyz00OWKHXG|BUEo;%}AqdoE!+JxYw>HX}ajx!t_pz`GEC~P8=yugPzGerzb01j~0UZ!N8_`XZG@f38gzAnawwj<^<f`{=Z4_BpgGjVnFG6Y4C*L&k<_RS6f;FcLh`@_KA;1bo*x#hvP$c+yyYX`mc?JD=&M6dM|SbMDmua&2hFklvfy^aI1HnR~|ooh;Uw~tp)wAN&DCm?R;n;W<(p*knIptN#8Ih`xy%X>kYST91>$rYtUlRmksBrdM@Xo@fK;?;9eD5-0vCq2qtGciw)Z=V;gig&NByhsP5ExFyRS|ku1PEoA>J1-czK=sQmNlG7Xn5=as1eVN^}A?e*IZ(`q{9<I&IeOq5`jG}4K9rn$lKo%Ta2Cn&?QX`WLFrRhwGK#vG6Y^S@PW*l^^mJK^-8|UQ!W5|f1OwzGV9=jQXSTlkmWPydzF1}KTMan*Lc|CEKq4-HQ227T2&UaL+uIaJL-mn^S42o4c1Mi>Wi58q!M_~-RcVO^2GPZ3Sa&smD=j3+-IU_tV-r3H?Q(#jDoI|RGW0Oc0D}(p;oD+pa5%Me+uzb)sV?gjAvawq-#5n(vkA(*9yt9HDp6&!QxwKpF6cO6M)@(WE1dBZ}T2iRvu+?H_LqTn!yr(6-jih9ntEbQr5r(>&uFp*C_29EoVq<@fc6OZcFPrL!IpB;Y34!hKXnJy$J8g7Wp>K49j3YCMY7#V*ZoCWPYB$I{*0zmuj`5%qVz4;xoK#4c@J&dP!e8_Cv*p}v<?L|i<yIO^x(e@enERCBvCE&NQQ$k;siO?8pZtTJ(5Ts-<0%Hm8Hu&04$PD+K-9z|%1x?_=gcs}FJXEP_ECc`aPsXj#81*ca0-OPW5wqC-h~QD!z@hgtM?$D)5nu%NVU|0(_JUOMnZeGD3oG`o%+~Ic_AldDV~KyM>4e<&DIsTXs0yP!DS#|V50N`x9aRr9xW1wV&Y&*Jzjf!#0bu_R@^$KF*obc8{pt#e-N{G<CQVbh#`|;RO_6B_;2Z@y&*{2<AfJ|5t`;@mT0JAM|a9RXlS1Vf*OWOm&Al+enhnsB-3>CH^pIC?ZA6OwsL|Kwx{@bc;-&cV-$-DP*3t~#)c$eKBvQtOJAME`u%0h0Bz(E<N_VTRyAaqejk`!aD2CUGDdXw#qK+#Pls|&(*j>Sl^qlpG35w!syVw#(sGJS%+#c9y|X*BLU7$|-IP`-Kqz#jfSPMN8wJ}LkV^PjE%Po+sMzl?h9K(1OT$NY+i9eYlL4>>nCDgPS+`Dg;z3Y|G%()iF=K$$fy@Ou^E%-HpA`f8+lbqxPjydrB$<0-G!+IFpfWlR&$x4ZjS1G>Uh(UwQ8_f)f$~jf#Xkrt1*4yX85tsK?K)6n;Ji1joye~s^DzS#AMv<+oA*Yu@VqmW>M%n*D$tbDWE_+AO!Al=mJ4P;0%GeJeQr(X*1X;J;M5*hEgbmK#;^%vtktvwuPgg>g0qyadhG+hawcS8oS*^+)A0+pB&xB3Z7Y?}e4DvW#yT&%j_o?^dGpwu$X8o*&JY-<%K6MgUCz5fe4q2v(9y$`f@ij)hKC#AjP#mCm`w`D$hrz3s(tjQNVYe=xOkb(Sn2l0H>z<C6WR)|r}ly&X8Hm0U=EA-`I|2c$Ha1{C<c5^b;?+KWWqruh41iU(m<OAm?e-4lhQcYR$$99>mHuta#0y|QHiE5B567*si5<qEK<O63EpL(WnfYb@h-pF)&U&K3}PMuRt+1FS*J%jc6K)t6LHO-;DDu`q=~$h>QkE_4x@oIix_-WP%;0SNwX6)k^?rbhK^M23%AlBn;|*y_b~*#$s$8nh$FyUS|R0Z5h!Xj`p9*X#)*Q7B;&EG!QEjHX-LoQGMEY~1w>Aq?Sa}WH394wjG2FubTg&2!@*v4=QUp$pR_QuSe7XJm*Z<YDAno3j+?FW7yN#kWas6040z5rhkkU=pz{+R@Y{OoI^P~@Z_?U#1kZ!9Razz3pi=;Z$pObAp%251QSO)1$@fA<XK_;9jw*%ubmdqaAS%HsX%p;EY@w-ufiu|4TQXf6Ca%4v;I$A9wry)~z)?N+^U^{s3az}`;Ne#-N)|%X^*^gc!$1`GNCFYo4=rzeVkL=VF3;p>Sa27BVSx?!IZbFbU`P3w$N9{YKzPnBB!#kbg19yrjf@opp_9It(hs@Y^z2aSdUPjM_$qcDi*JW7#bbVQ8rT`vNAGXCf0X;we!bueiwR>%b|*jw$pR@~Ud}pjuKHlKcyzY5eCPRjI&*wG78exbJpL15wk;XG$w^N#$wpuWbsb-$=sEUI<%u}+O(&XI?C>Bx-Hm2Jo+mEU6cs@o6M^Urub8$!TZy0qpjIN<<CA}`#x5Uf1{{QtEuj-3Iu=j)J+Kc^XTE1}^Br<X0~NCWn<`Pp>ru*wcVk|>J>X%vyU~uwkymCDU0l&ZmTgN<m|d`L&J%y(??HZCII^G0W&$wUj{;WH8v{wV%~`M@IQ0Pp2vd2dl}pdbH}M()co|0cLle#b5n}hDo~D}tlaM^VZ;f@*F7yhX2D8DVV$#VQLzC`YT^rCKx5W?}c<$+^j0a<%ASWdQ1Y|Rwn;9)9^9jD*^e{Vw6sdT^K9RsdbnH12yIYmbOP~dQu{QT#sAG^W<#*#OXDF0779(C@iD8nrlYAN67skahrWg)(dM>#?ZpgC0tW0ICb(6Gd$i>c)#6Q~9$jqGRXOHu$yeerw_Z);v)6>%m>ZvgxDDYr$vi7L<6olJa;Td7i-E)Z9#N+sVa{fT980grTG6Lf4lde+!@gNzL8V!tU7Xu`sI+V{!ui#hc1|KH^`PJybc}~MRoA_$-9Naw*jVZe{mRP}00B+Co46y>I;;_+7-nkuX240^hK-Bp}s%vHCb3iAm8?12A$p?B;mc_;P5WYYiUTykT`*t!RED=fyLtI5rfj+s>rftNGa^%H0gPI^cm~^(!7}G}PzTE1Fg^poDbIX|8CogU<A`luN4_3o*ZH1cico5c13sS~&0Mydssqc*~v_VMr__`xV#a=NuDLl3)jS3?q7~Abu<vE47X9KX1D3I<#eP55~FoP!EHVxP6q9t3r-eh6<w>rIpl6#D#25*do)5JKkK5&@Fqon3JNUaKF^LB^z@&BO;4A7^U!3sN;Gbk?i7zM<W;kXuqkQ|BjvY_A|Mrf>hK{m?1`XrGc=V())aK&@ix5K|}1hM*ojBt!RqI)H|JZ5!617T)j%irESm=dW#j{J`EB>pw1U7ndah|@fxvY&NK^&FnRfl!nQ0p~OW40n-DI<SwR5_c=6sY8D%xoDP|iH|)=&uK;{fjXDz4zrw`SFr(gHenYoW{j33uuy2j>$xDvYZ01x*uYBp<oTrIE3(cErXB8=aB|LWL3?8106#quFESMxeGG`FryN&fXvADC?DE&ysLaV^u#|;siA&q<)ib5&D#Q<G&=6gZLul|ur7DEY=;?e3LvR_sXbiR~ISaH}sEnZ@{e-h%yC=V6ynsR}BP);v`4n=n=*rh>BGvR5+Ph*Hfm{GG%TsRW=(S~BfgkY(G;CKOaP0~;vfq3cT?BP5OCt?eZCt^`Lt<3gsR1P|#7#N`&TJL%GTd8v6CPNYffWD{pLSwn%i)s7BjL$@czm@R8?Z1Iw7cEz4Ms7qkBo%1@%E-af#FQuUv0<6CAL%F?E|kCi{OpGzd8Dt>1(K?u+X{j&35*X;js-p{Z(k89DR$QvF`L%=I~sPi%8ZfdBLHX^>!||qYLg$IOj*_h-#DPFfM;4xYHW|&vxa{vB)5#f@T6A>bQz~#}gcWD{uYQhLcplzF#B~8QOP@t8jxb9pwSa@qb7T%0-Sm?u$u$)cN-yU-X}?PtM#AF0SS3y!ErmabujeU}tB(2UuR_nHh3f0oU2s2qq$7W1VIIJW-?@wBuIpGxHY!9ID48m&o0)#>X1zy@@_sET*r-Y^6VkqYNd*LsBvgpkfJAYIKt)xZzu3V`|2O)l=3YGbbTLPn;ZlbPCO-bq~AE7{)eI2-qLfjPgLWLV24Kn!Y4ZJw5y|bU)`<=~z<?W1{`!0nwE~bVKLM7ng0_GG^*0WqoWGiO-<t!=@uQE{L#Z&9JOdWZ3Kn_6E~bPR?5W{xE}viuj(69n*NIkG8q>QPe^e!_CZ-flkkDdEf-DAQXwmBz4>D7A9edBcYny3a#A}x6U5N=m-;j7}4ceGGjCZqk|&7&+yft4@YFQY~_PNXmxb#m>DV4KNiKZx(a94k;E0%*$rsEkJDG@8G(j6>*K4=`~oaOJrXh%D?NlfquEz#-v!gzI_9tNKJ!Ge`@@6)1$n{uZnOoDSref?N&wzd%Hhf}Wk6hNGc?a8O1_Ts>So!)*<%c)gHsO_@gAp08f47d@+60zq!&-AZl+ex_MS}!4}*CE5O#W2NSJ8hUSrd{EQs$=Eq4RXX$CEZX%4WXPHdaFwo@T(0&_4|z_MC3vInQ;;x}|n&~Q-FA2VfOD*LM8ZW~h{un8x(B~>r?Fs#J`_^g^=XSLE)UNyvU_+*EH4rexcBpfkLh=6)Xo9ab)k?kXPq+a(Vfqc$$r~lc|6%Z^h;fEhW;q6g~IpPF0F~dTTgQs~rZZXS_)nNGTTn)tmbi=Hpo>x<WO+Mnuf#SH@7h3{`qu(hra)|aB7#v2kI}$e<$#EiZTKg$5&Fw1<5mPLD=?aO%$lpEOwSq(RMvY=f1j=fRi?|sxM-dPz{^jZKM{!<U`glH7T+Kj;g^T6S8*|T!`OwpJ`}5QcyWkAWaTRY2Z)TLe7z><62GFJ1kA$tZlI+hE>Ja;z(wZa1Ur*d#G+_I>sJiK;-6K~@LZu*&0K<$DE7`+Adq_tOYT|mn$})z_<1V<4wPH0(g)EqYHz!DX3N~wwj{DhZj#>24F(Sy|2sr~EChE(#B~DvG>dA`;;O8&|3$ucXO}?(pLQMVisLz=ThCs@pea2IV=lPDoS)>Rfj}+!4n-qwuo2fCe%}r<4agC_v?i8=LX6k0PQR)n`9=RkdG7OWTTff$Wg7@6u$f=D$XPaA=4-St%D#XnY={I9kH)_SR-u<>LRTwf%4cQkBh`b&jZ)7q=)O>d29|$4gh>sgx8R)~jQwp|y{9H|b!Ojh<)sbcaEN<MA7(vs{!36f{X+(VGF_5MMX8ke(Q^;jeqLQx6>>i#-p||*JmXbry{sWO07>TEco@QKFKve=A6@ZFu8<Ln5NZxGL4HASP!oW-cOoV0k-eZ*+Q7+=G4Ns>p<_Ch6c@`*k;gNu{3q9WFVqobtfaVy=+&&WKF>-Wxw<;#jWwaY;wcAgf8DsgNUV<l_DOT0C9Z2_4dxmD8w20M==;jvq9%lffi9lW2akxVPLNAz%F_;aFEFNPhV$rz0mF^o|9*1|t<H<v|OFDwCFzX6W398RpFR=ot8i&Myygr_D_uLJR&()`4WJD(GA)I`}E-Gldj1O>U8{99yACL;cHouI8o=BPvC=h!bz8z;c*fJ)e3@$pdK#B=wZb1_R`G^5#v`#Bs=62IL*aysLV5r8suHgYbx*mpJ&VYDoPx3K~Kl?=}D!!*cRFAb|R|~qCx6o}0_h#I9>0DFD+RWi(!X8#b93wc6jJS_2b<nsL3oN5j*AIA^Gx7~W^)}-iE|wpn^g0i)d5RZJmd@D~PjD2w-VFc1dkc2z@Q{$o(2gVJj`gdb2HPsLae9s(HSj}XV^eqokh9KmILYbq($VVF2tKq@t$cM&eNGK>ba>+S{a^dAR2tJwJedS+BpTrGR+sD7JuWxL>vG!(?N)zgrEMFv^b)gJ2V4zW@`SL%c(6@64J4cTCS}r=W}uh!x<**%7u(KL0b)&m=oUUs4G()XMYfT#1hCW)20~oThH8}deC%oE;_>u)Fb#sRJgafUF%{y6fwx@>dRzv<|E3B9cxHO-jQrt7C|~mio?xj&=TPr{xtn_qESzW?b5yKK`f;KqyNjUxpPgvE>tfOzEqNfROU4>8n0_&WD~`Kp0zawriIg_<&rISY5@x}T_l-OCZwS}>8#x35hy9-SwMmFc9xgY=Qgb*A(6MJthchUuF#mSxmnZ>Z;i0c|#oA{I$c)@dnUr%5i+hAt@a&U_(=MgjfDgZpkL9qT)bb3~C+5*pSb6rQl_n<@o{x1Ia9JOtIB`O}1{guH&{eIxa}V%jy2Akp@TZ{0U<`(RUc<(jbgtVJgIyDq`fJxf-c@afB#OraqyU&GHI0C}Z5ttip)sG~p-F~iaq-s)rQwK>*|Sq&Y^I8k@$e`^mgUnm@Lwo4G!(U3&l*J{^VmrmHPCxQi>*yOHji<D*`;|5ShVMimyU@lH69#ZPCEz5hPg*E=_ZDEks30`7GLsu$y9_tn~!?(ZcGHHj}ymg2LZ3))@%dlU<kI$Pk~rs18-z50TZBgQv`r>)6Bt$4YufDzh;*ohyw5c_H!j8o5{=JIl#LhnVV0RyZA5T3qu#|R6k06Y8V)Sliz&IY0}GxWsaqIYbYh0bTbI^<ifABS-LV6$@YI2Uv>-UJWQL0*I6_5v91aTk5*nTIml<$WkK7I^2@L}6;!|W5@w2;HH|VC>2d19LimEnopUBvO>;s6K)tSJ;&HX&!WFk6cf7*53Pfj>0JU%*CsCkMI=K+ouLD!{Fk1`xXo<!5V$E{m(qlOr1?~lB933cz$lYl4dx9;D2Kd6vk$#gN%Sa#WSuEQ;T#G(^j{3n7(S3E6q0F8$EiLw$<&btfXm_K$&7?}KChGc=?C!<!Lcn>`*Bd$zm?4ul&+`h$7z735m;wSQ#mHZbJe~~2tbCHH;}jdin(UHL>oCW}ca8NF;)w44a~$1dQ&iP#rROSC+P23TCSLfU+RpHaw4H7+yyRG<ym}%SZm5^Ek6W|#`e629Du9a_fB-YwkH9x@I;J`urK!uk$8Xil^z?tRv#Z}U4>mwNS9-RahZla(f#P}W2+NR4`dV-Sb|AWpRP+=Z%;*RKVK}k8_Lxh)DAFmF<7#g>qy`-G5zuUgqYuH`;V_B+Co@2TScA2<jv1g`vM~)$2yW3(!V@1$tQp29juD*J25w_|y9xgYhyGUMA{6%{<8Y+h@w<js;z2ib%Yq_FYZ!ti(>Ur~-2E3%F-f<@v}p379m9?ByMct^p(p2_d$0jsnsXsEtlLxqesQ&Xjk%H2GkUL>+8I*I8fueZXKB%5ZR51Lu^3J671oR3%v#AO!2*FaU4F;%3>(btp*f&WFox3dW8?3{WC4P8p4!+hkgZM|hQ1jD0r?ipwP`O3vr#Z-r-~>a`5KEK3Rmh+D%%iPK7l1vTo!vyI<Q|Q4hvM~_1rp>g?Q@IS@EBkdxDBlIWB&GC7Jrz@&34W`@Zvpgpc~f@@9ZGWD8Z2p5Pv=Z+g{?lPWMnPENbhd2bt`iqO3y#L%mtD;M+2F`EE(0c{>1sWbGaHHO#5cgH_lF%8nPQY{k_9rD(RAJ^f1$AAOuL})XH<6`8RMsjE)d!fCS#7;`lePig;!)>;^VGu`d!(_)vDO&Ov?DD$By>O_3wUgfsr$;Xh6*i3W(ELNS_irMBi7X33XJJAe^q5lyH=Fjt0@`?pW;j|-4l$vlLJ0tZHqszv?ERv4tTa#HgcX+qxET=xg3pM$-ZQO5RMzayJMI&A!uT>Z+7NqWrYUhn%^Zm-)2o@;V!Q5o+PwCC06g(Tl2j0Nd!xoAGYmLK=Czh<L9MzxeeL36vi2L?flP9cTSL&L)tElpZ;a(zmOGzkhR+itc#HKc*%27fnJ`I${2E9p1~9w`z=Nl}pTrP(BAf#(mXiI`ZP=d?F;EYtEafPz)4nR^6C=XK<N9=ZW1Is@$Yl?+Fbu$!bMR^zf_v5})gl6Gve!FP0J1t%H>j&E#81UD>Bx7!1P5+usNPBZlTeCq#3wf93Co&$Qq68NSmgZW>~7*r&>tz~(|fD0$Z;4(-O{45*?l7<bSETE>qC&FvMST&5U%*^1}=6EIST^+I+u7qIy(>l#GV3U(vk@hi@tAG0z8`3RWzqtwkSJc3H-(q^x;-hEOWX>&B$LAYe7ZD265S9^b-7G1y@Wsf;1gxHhvT)t|Idcp8|-OZTn@6+YV@+hcQ{e5Dp?Ag{fFQ;kJ7^Mtn7FNKZ-wy*dB|lX-wMfU8RcHTPAnI4sIenAx<@Xa(1+gf+DYAYiY2WJn@VM#07hL{2FyM#jvF$L{RJBxYA|v|x4<I(PIoxJ|AYi!sKTzgyX^$dS+aWkrsYef#!=iG0wcJZNIJ97#w6k48TunXl|fG0r;?`b$J&Xr3E08G39hXIw2)o+y>zH=M8lOWclo(_K#I8T3{7BRamR3`E1^{^n1~XOAMhLF|JP3Uz7-UJTrKqI`J&FQ%q2*O;Jmf?>l~0W(V2ZQ;(X<c~2Y9PB+D!pJA0>-__yHB<D65fps!xNs0h+NSkQxw}IGLUL*$2tv4XUPH|yt79};*xh1~12S)Wh<MgYLsd>dvv{3>=1;~wmuv!SnRIBTA&WZ^SSc^V&fEx>=q=G9skcOrj?e1$=nt>|YCaMQESwNS$q+|Byb&mur_c+(h|{@@qlXdfuc2h{cK>JuG<;t7zP{;y>tS1HX;D4EbHM(^gR57Z_MP7W_74Z)tnPoa`3Tg$l&D;pY+rqJO)IUzf;rIYyuZ80WRa2s4Pw}Lc$eUw*@7$#H7{m{D)O`=W}F^zqsYa1zH&H-S%k}dT7ZxAfd@^QkGuGXsSNQy?1>2s$3k$0T`VXho<5OGZ+950DSStE1Eb&O$jFjrvOjTV^-II&8$N-bJ1j$}J;jqd&*foN!M1KIElYcJ5tLQXjQ7O`rkGPgwSA((;w5@yheuoNbbyF=;c3b_T*D|B^TR074y-{7l?E3Pmys8V$e<b^sBf&gXKH>-E@8R^Gn~(n580rBvLN4i&Y;s`GnHy{A(ubX+-JzX8zlSiKF}rM&%#JHceGMmhhe*EPBZ+#5#r*kY8%9R`SR#B&T~8FoO;0fnbN91G1h~Q84RsPN?uQQ6XA(bZjfbVJlP@4HVLhb6`~)QStMCZ8SF<MN77hGZ1~ID;%c}tDwLDIuLw;BH6U8dHcu@<3oN>mK#Qr{?KLnWkhd9vg5V857Aagyg6a2XDG0!k<63)1dJ9vz)Z>I@mB6;L`rNklQ7EFBND$GOaZ?tIqK2rc*`@V2C~b*u=Xoz4A)VF7EZ#rCSGT<%ygPisTL_&f5x6NNT?aI+D`Jl8+63U>y}hyX7<V5NC2ZY{orxWf^1DGBy6vUk^Sr&9?CV7Fm7~tI{kO5p#@y;F*?k>G;NgJtCH0}q67K1qV;v>$bL~YDe&1@K#N~KDr*;;9z?g-^sUE7j4I~1?mB9q3p%b>KWK|x6HZob+CJaoEB8YAfj>pA<>dQ9q$hk$9g0O$Z`3Dz<Zl?ZEu&edRY)j9)gEmis#t5LG&)||V!yfdd{pE=QEZ>k4vLhdx89n>+?0`K4CF;c(IPvx30ilJvilc|afHEJR{k96K+#0Ak_n)K}xVZ%D$G`)aDfCAlC7z`UuF)@>9-nT&DUPY}WRA5MYzm+Y^)r;+o`#sVoClGyIWL_)xSelerTFuqexr2cjGO*u9A%I;!VW*3`yQQdM(dFt_bmMU5Ao~Z7!B3{nNG`{aH|k~IwdR|u3d6WPqncN)lqt-G0cI6&2x3WJi_TIvt(d3Y`^GB!(C&A)B6jM)TWbd*pu#Z*a8UhTyHGu-ERw21y{^BZ8|W_|D6mK^AF;nK&*aTP$y1?z<~G}g>mn+$`2zJnDduQwfWCIe&Q;(>jb49gGNmA(}xEz8Ee>bHx;ID7%z92I=5V`Zl&{wZ=z7lf?!}f$N#!`e7Bt*6=aU5Ni!WcA@FyvG01GVxo@H{ZL|-M=Zs)}HL%sCzL~zmXxyA&w>@S$WIne?OyBIafE(f4A-0g;boyA^o^a`gGcoN^IO_Dt&jO{%1DIM|$mFdL2$0jv*BSJ+%|d|S&`gEBS6k+f1|UTD$(5ue2JWQimX<P96im~@aXN3^3&ej7I+`W`m`vHJ0K!W;jL<E`lEO@=`^=ex4U?L&=T|5D(h-KqMeIq7w8fy<@_ci&j6+bk+L{=pdp<UnHp;6Cyb@|v--*>g5Iql}2jwdgpl!ZK-Z?aG+;o~J6lURNzXv*>H^V|h;m$ELUkK30F^crOg0j~4xO`MAR+)8k`Kh+qMgPYj?s{l@V9EGe*sXV*>Cg<rL!E#t<z;apkX%dwXF&Kf?=Np4k-V{-Kek;9`vKr*e)eedtVW1x@L$f&lSN>!NG2NNl|gvvaGQg0-WpjyBOKk&rS*CouNW6=&ESfFh)vM8B!!U+ccXz&IVZOwI@cQ#`Dv4%d4`X9p`#WhufLrq5XQop!PJ1~{B#;W$Xy`N1rN#_UKwXFlh2C5l#lF1dlCY6uD9v@fo>%`A)RWsfeTa<rylWWbExdyHq$3W;7dsbN)8_Z#!y|gRCr!2%t%7po>WePw9Yo|maJ7I(Wg}JBg`|)>1)T_FO;!pKg$VE&1KcLZYVXMP-?54Ab*u`6l(Zm@DZd|*9mChPKM=ZaxFdn1l-<Mg#DgF4X&6Glh1I=GwilCDNi~iZ_=4g)R<odO1NW~8P9kg7e~z7$hNU}Mk*J3rGyIxXx_!~JkG8UbFJ1PRHIUXNxKL;J;rf+03m!h$cLABM=F)Z^ZjsC@fu|k8afJk9f240Z>e5~HQ*x8z%+L|EeL?4ni<J9kqW2+B1*MVq3sL3+ARP;iUx4fu?><{Q13x+Cij^QmqXcoHVRyu>d9lA1nt=A6i3ZzU&x-;Q59FZ=>zG~YjOEdl41+Q(U0Kc!B!ZbD~O^2^5azvx?|Uh6CKBlmMD6eWK!UT;MBT@x-|?>Uyp|jfzZkInD&P^gbn8I8%LMJ$YpzA2G^2l9ayLiQzlQg77>ruGhM-BGlI&4>8W6=B@MM5m#ArT0=X}Tfv8)hd$f;#lb#w)LS*Vpoy_=xQ9Q_DJ^KvAeqk0u=NCxl_=Mno^mxueG4Ex1ek8MeP`s9pC5qz-eL)J~d}9r80J<(Bxxfq_zkGZ`@XEhQ#LF-9RG?9>`x0xw^rsS~@9+SD&4G<y-$k|x%zg84-aN%|n{>03T4v5zsEpY?Hmw&t#kh$NFr-rFrIEjc`PT_Xu+Tj}0jmR~miyZ!xEy)>;$ih7*<zB-ubh3^Ze`njeZ3!rgFD~63rw?)%Lh0Xz@sah@E}55L>d8vJ1z~J4kjtdL!NXTt8~hE{D#SQ>7|T;3%R+r{=7*5oI6iNBQo|oOwz{I#cucMmqqs<|4f)0<MxT+_t{pXKF5x4*>4T-k%g2N*vJ*=WFSwvF`av7kY%^uz|ne`!MNQVPT%-pGw+S0@c>Nl{b>_-v!c&R(`pX=6lRZSJ_*Pcj#!Oe+P!gd0w7X`Ph4e?JIpM6v|h2wnI2-6=N0EL`T&0uHX_B!iE8*o5b4U<o>(nEApF1XCWVm^m8D55B+U;zx{~4QXoIM0;{*qCnYM>+<?~Kp553+unQz+K#4)T;kY}z-oU*p3T&Nwi0Rbz7#F>!ZbXPu%^lGSsDWL(=2&bR<0M0|zV_!J1_H$Gw6Ui5l9)zoO)5AEQh3Z*fxA8gSBw3!plkP{B%5;$7mMRglH$2(srT3fadN@S&P)?@e#nqq)m>qRo%J!MnhMe1E#C;xGN8xHYR7dunyf_MH)*}Rvl4g2%Vi8g;Xgp;<ug28U_ELbSnGFFDk>8?<iY9p@t6YF|G&^sO?}<GX$E<yJ=wv~I`P*v0mW<{t44Ftku1KVU#K3y6N+2KGKz#(*=fT^t#SppD8gpmoXmglI#3^FG;Uox5d~k6LhMkfsd<^{E)}gCiu8zJocg4$k%<MguRTG|VwdwlE$kqVZIR<ZNLT?$<eb9Qo2|!QIL&G*qHVPjfV+;^7Vqn>ciwc3j?<*_&{PJqKW5Ld?z0v7-Y>gRKMCEgC!qO4D3%p6!y>}X1h*T;*+TriYggMr`Is2#CL4?q{hN@i8bMFXmVa+n?G0#EfW(-#f#L)BQu(Qx=GT9<4QZ06<w3aO6MIPnN6Qh8sJkC3>*rhN7km3@v$haJ?65X>2Jex4Uwrf5^f^iZ!DId*_*P4fR#9%Nm81jTUaBu`ncXg_~KE%b{8L%3x#E)C2BUUxfdybT&Zx3oH?QaGno+?Tg3jC|Ib2YdVzRew2F}~V!+Q3P_#a6w5sT=T}KFI^*LK<ky!<%Q)7~W(ymSH;R`PIrVRA@p6fk3#=<ya)*9tL8aR)932ab#*_VmC);{g6X$cQ?-E4Yf-PPw8-GVP5_J(fCE<J;PlJT1oD+LJfp}3r}^YYc<e#hc0zSay#>JqY1Llxa?WbLpvhk5L7aIAx|dnVZeB~Hprmlbab%58E1sO;!)|Yu2y;|({jR^mRSSWlomp#=Q?4j){gv+OkvSam|0JfdRlXatH<S*hy4-HgD{#oHapwq>MY|^)oJZCk3AruoaBXe5}jMzHW*=?R$tYQYv6l5eL4`!Vp3qDZ@YbG>)LFc#0Q<r8NY|G0OYl^$MK-V0d(~o-RkTI5;+eX!|z<Kq`DSdfb_OVeoWBifzUiS*(xTDZ;QuE=VRS(=R;k+r_=amtOh(+`V<$FrPXThkHwVt%veWs_UzA$3r%dbVKNsbo6`TwKwajf@csLIIdGs($(O#?3KX1z5-OQTEVf%Cpr-J!Vq0Bggkfb<ox!Y+)*=Q2)u^yXgnxQ=@@(^dht-{VIowT{b1$aNxnN1a2)UykB^rD)H)zq|%(SM%=7S9glZ5;;a`oW}?m!)7e7ysTV@#mzxRz^fd-`%AAnv5aY|mprxzs*`6~=j50Ej&QIsTJ2-!LUiNm$vzL$x=|1hOM>J@?K+X63;UNZ@LE>=%bT7}5^jF!OHRZ6K4qjGo|c(aPbiri2d?I1vSdq?JV04z+-q%YG|ozo3ot@GR64$I8fka1y`8gyImf5l8X6g~of`PMiH=-~;UZZX|5b1aXpBd!;{}y@YV_#bCL7=Jp=2Y{%zSehEQngkgrYH2u^@XHE92fWfwA+6oy(KtC7LMZw5oma|$R^P(3kw5Q6)s$m!pK6ZT_cbI8Nl>DhXrlzy)MnOiwby;sXU&1;>*@tau$|=Ha-HiOSNP$#=g=qiDJ7G8C>g}m845V1cE0yBzA!lDbYyixRrCuy&x|J(X2r3{3I4X=ogn~CtH?dLa*L-EnRfVVsZ}6HZnP&<cl#Kn@A1Gk363|&Cvxc!M{7NdKR<C(Blr#ou8JABWfDlCf#OZscdgCZOY><4p3k;9txyI1+`d&LA4oH`cs8M5NE5k(z!a(r-^PXyO(ziXej}4ONOhR&Isn2u;#AyTNy&>ll-bz$){Czw43%o*HuBeP#YU#BVw_!>K_g>kNJs7dlv&-B$5wX9aROUtJfZ~Rm8@BNK>!V<LjNKzk?mcejCQVuqWOY^uWtmJxZL&V+D%;LGTYxS7&SU(rf>dDBrqnt<HfV%sK!fW>=9pix>F}Ra;4MjFLFpY62pQmMz6V6TebyTabp#wQmO!JPUdW2(E2l^=A&YR@_A{C}NE^f)HaHn+hUM;Y6u>G4c5~X>V!{oY38(GYb|ORGF<@zCe-kDp#Wp8b&1xP)ChPu)w1<(4s~8OqV4bA8katnCnNoRXGQ%TXOhCaJ<_hGR+jYfLr0zfiRA(Nc%;en^7n?ZnZ!Np#0Y)!|8F-GigO@!)-C@#DUTskj#^jKNKI>~5c7SS=pnZ@8l6AoG;)vz%rlEvZ!jbxV+nUIU%gH!HYWafYDem^j@^JuxwE+ChJ8ooo@CgiBh*3%JS>4p#$(^<^m&KhA#|p}h`WdTK#vO4h;O#rrab#}xvkuFln3f1o2<!5v^;GP~-eTfC7E<XcQ%!v#n|#u?0iV%=J1EuaNg$w~0)ke1mZug3c2>8<&d;f&lAQz^gS6{RXIKk*bOlVw;pKP^Ko&LWEoa`7#*o+ALgT&3hn;(?9j4A`R!j_E3paK5J58q;)Cxa+G0WrQz_|;I=QE;-1J?E6bTb^M&fMJOa$whZ-CVU8rv;D~L*WlvXR~92hfGjjsUn9qjH(g}|9NM_#*Uof0~GJr2}7#GtIla!5TU6a0ZZ_qXqUJ?Lo1dYUdP!Pl<<1(<(Xpu><r)gx&E~9v1Sa{WcvlZv@%$RArycuM)G5C6jaBI6FJ57Yk|OHWAG6)P2>9BVf@TwlHrU<PDYV@-u9DZV49(DWdFpd&)590<p|+IyqVZ`HS&j(ROtUR*pk#OZkw(&enHIXsUbWE3J2SwzeNx19%7_n%aeMP1P2cQr(W1sj3smbfo8gG(@8!qi<vnE-N<2(Dv~U+nbbv@2xT&XbQ{evgrv@!H`p_YVQ|kl!daCIF)7!C&d5?NF=X`b`iW@x+!osu+Snx3l$3oC!Cw1~WHE|x>vi3JJ+Co+w~H(oVGpXl8Sm5tC_=zVBX3X~o!j=X+Gpn&fPjO*6m@9JA@y#XnVPen6lQRQQx>BO-dDf_FB(fUr<!?kldYKu{<uw&JmzK8+RU4IDht)iBaA#CspgzI#6$59J)<p(cpNlH$4O<+IpRyG)!v9}>Cym)2*cIpIy=-f3%WYCPE6Ox@1~kVKtL*#a{*K0jYT@L<q;F7nHK5kaRjDZEgP{Zomh{c49ba*05kf`B)#MfOUOnvUgGN4I(hJ0k6`~3UP!>6%HmjrSr9c-;yNkfIx@5E5wp`w5yVrWDFNytJ;ygX`((IgkvuUIdS9-jH=W5+id9EiA5tjDnJ9!K%_9?o@6>+W6IU?hA=Dj{anFqc4rInz%{D$}Xb7O@us7?aTE?7cK(*4(nCYDYo900~wf*M_asQVAb@utdqG|u<0d>cLo*0DtdT%+9(TpgAcVp!Q2f9Eo2`Tc|$<5bJ6%ihwF?AI@JH?Q;6iFW$NUt#Pn6h@4TEtGeJcvzWkL?;Ot(XxXG6OF_js`ej`OR;PsWzn6b2K}2I%2ccEB(j}I6MBHA{x+VrT1vl9V-vm!uS(mkQf<@n~Tje$N{1A#+}Z;fV|rPs_A_6EtuZ(;uw>N3!+qj(y~7$+G1*ZcY_%p*fW<LIKi?7Z1@7&M7T@`6FZCZ)y-qs;2A@PD#yqIUL*=+g|s*4Lj#YyddDd(cgb7END~sb82r>){IlxGv@`iC)|3D(LC(pGQFxI-*%Uor7lL3~BK%=X7XuG=2gcXpI`5i;52w~`m*|km=@w{Hkwef{&M_m9W~ONYm&LtJ{REGux=cCC6EtjC2M{uHz6tC*xVMN>&dUbmq2OTz(+)LdwRZ%pDhw#n4Id*ooQZy&lUXMr_vI($A+(;Fyju8cBO`f*tk@0E-OWjq!I>44`&o`7fM<dgM-fyMfsa8uS$G1Qk&{2%OkFa6s-YaJOk0~=n9)^j9cwNM#mA$W|94+!mSxMTThR_}djvt<7LWJo{&&I5wIm|1tB*WqM@5Ygpeb@$bJ^C9-7fY40uN{1I1KVRckYQH)PBNP{e<*Sd8~=)BciH?0s5p@%Z*9{U5<l*wj{P3M`hAw0<F_oaQEcnP8Z(CFbTw(`w2V|28Yw~*r7`8c%e^X4~ZYLmd7en*Z_Ta^u|CtRtA|BEV+zNvoLJeUTh*+0AT&nV7j~z6xqRq&BefrT|p^ppJ(^UsZ>LUunes6f~#l0k7#uCRLk>D(cN)zjb(U7&Xy-k2Y&nGNaM+9j<F;rW%wHMk}8`u%<0+S+Ltk5AB5SsdP@3Iz`}yv?<()(ZgP(f6-A4inRu<WV5A8*c3Swa{yX-=xS!Ol{|t}+`EO5{0zQyC(kFU~2n3>l=p)Wr5ZCtL4c5)xaxtce*UF`p5P@b{>lmn=t|DtYQ`3bt9xPC3A4kH4(Z^&<%AN}o!9u$#+VIDLWe9a9hN4g#3j*#e(>ro<r++8VvTWz50xXr%GE0+RY*_J{^s?OL2{`%@vmhYp?5yl0LhU0%o|whr*qEIp`8^&Z=`)>sESCn?8v=&GlwL!}ctXVCQ*GmHA7WwW`RPnXH4R$#m=yUZeC2ecgbQOZ9(t}&(<j6ujzH)e;Qr<28zPZ*AxtV<3t=tQ<iM8&Ed%2dwhcZ(X69MrY;rZBT(1~ZJ4Ke)o5rRYzJR-r3uV2lVKU6JOAblsL$E=dareG)EHWEw@*c-RzNg^0%IVjR{*nh0D5rtd>q}0~Qec`f17;ajpEEQ-5HfeT!=atb&^55Bvy$JYsVI)ait{Hq@bl5Bas9fAp(m60A=9ilTKCn#fdJwxRJ>k@##jOE6c}Rk`e}{qp&@#!t>^`<V{m{C{n3-XvdAnQKUH{*UpY0B@}lLnMNc#0ujAzjmaSn+N9G)waH|7mKVi>?)m+BwQKHDPqvqTQsiH9;KJqji$3NT^7o@|8Q^4NzrPWwdMMT5RFKZwIQ}GOq^N3u5=bW6X%@eE}pHRKzB4+7yku?*y#}zMo^Wto>wX#-?W8&R}raJZ|cLEFq6}y8G`Z5#eqJ#dfqF-b(&VH<%tGTr@q;j+<CYE90J&Jb03RcBexHUPA#l96Mcs+!h%rvoDVuxp&A>gzPAuN>D?P&kkneUuj!0rJi7Wd3|W?S=5>{C5aR>L^a484(EU}=;%ma~Kq3o)_4WE1(lvy3Vk#_-A7ZFJMF5lQC+2LJGi<*G8!$`<p;T%2;33m3Q6rIVGgWDt&$B7#1G`298j*jdHAW+P%(xY)sNg*_!Ln8$`XP+@;G?WNgfxv>F-4l#v&hH#?;vX+41BYsZf7;5t71FhPXFq|uirzp+EqSiQfeCR-NJQq3VOf)c^;xOABPO-CNSFXzIQub2@6FlLtTU_3>7RF!!uln^aPyRoLzC#R>wJ`qtABVm>=eQHw@&s7jQ2}$ioXC?~Hu1fVuyFD$1f;e*D0CLT*rT2Jo=h#M=sXJM@4)eHubV!yfm`3Sl+qb4EG6n}!r7v$0BzV~@v?IwWb(ioltuTR1;=ihysQr&Ul91AJSHAd!&Yd_&vXt97*ujA_+CZ#K|#hi-=DI?#<<TQ6bB*T)K5Z>lR%OY!e<IP6@xq8e_|Y$rN(J!a%W-NG79^ZJ8(#uRG$#c(A~Jn_lSTAH47T`k^g?nbW9REI=!~(ufC24IF?#qE=Ksl+H&S82dX7iUZzc_6;W&ZxhqzMJqOGVn9sKuQE>QMWs;2hM2iOuvFSM2$6ozK=Gqf4mO2;2Vi~T3Z5Ni{cF09cJ}_xukh%_7x=tjCLori0;U?6}syh$Hkrfy2zMek^ez0UN*pvm}cl<xTq&jjz&W|`g=qg`AfwVJ)uH<zD;L2Bi7B@TWp>fN5Fh{|()L>Z8VDW<E6Lj>k{iZ=o7HmQo<zs_z=%~M=4??qM5662JSQJC2J2+=OFC9@!x=IX&8)xVL@I1p>5eHPTN&m(m&UP2#7w2ay_V9IvyUxi$*GQQ<pjl8lcYG>aGLE{YteaPynATxBHq^wgV1P~JaCfH0UQ2!i*lR`kq<)7$tu5)2zhfxJM?Px1IhzJtwVxK&df%|+V`RgC<sYk)yJ-)*NQtc;NUHRn&GNFGDmm!{{`vHq@*<|4D~9M5v(do`kF0Vb5j^yAxV7AkbM)Gk!$)jlXR8Hxe+;CFLWbHLPNvyLdf1bGIivTgs4P4cjeQ*P<N4gyVTzrRw&l6e*qg|?@t>n6FqYFa7UMR=sKgQ8HW&u51lnOHvex5?M*B`yS*E6$_H_JJy0Fck%c*^jS%KzJPa0+4ie|C;)j7$``#h!L6>LbiPP}|$Dhbs%bhuQGe4yrCo<PRuWm<=eR?hx4Eb6MJ)v|XeXK?L9$mOUE&wfv|vj5HDE<4#cE1U9X*sgP;eh*oEvbJe>=!b}|uvd6FQ3wEq!w~Me2^-#=-2%-KTi-Iw!y6$!iCU;Dh{`4>O#2cWcz2M`#H9(YJ6C$Eec9U`?|T35HPNFh$b&6RWe?51dM}jm({^3nwr@HIQyxq1^xyu)wDR)Wl@*gptu~z!W2rQil`0#YCOf`NI;O!e_jn(-vov;xm}X%wFI#?3{xS9u!~zwQx;cknL!)sl#fk-VoKeX0&tmi28<OlC*#7mi^O)F+;jdY=i0iv}CP(g(HgU{2Cn8R)?aH_A5YB{9Id$l-7m|ma5a_&#Fk_=w<uexIG@B}79}Q`1Au`%p!-`EOPcO}(<J5ueV_b2l{%88DwRUu@F=Fi79({m0`jeJeM9pT>25P=8yd)48resHihO>jBgB7&M7_t}xA!ss6eb4@FadDE^Q8q9<Numq&0Ixhv#!F#W%@QdhpT766^Z9?^P4xM_&-q=>e?N^Z=hu-4$dB<mUlI>q#pjP&W`_Ku%-{Mu{f946a@elje!PD&Y-G{@`Dv6p<^Hap7MPB%dIY7`EVwn}?)aUFzuda;^rVBZ&b+eLpW1aT=NrF!^pbN|?e!%7^kGShGw(S+)soJOz5TR|*q+~!^Qz-<0zHX)mBXVu{Lm6?FmlT5XqPfNCY$TGp150ovV}Plj#Yn}!p&0(<EJUrk!Sn)HDSZ&qx15qCw>oZ{$xzD`tNAC(lU6x{bbL6^q|xIr7)iVx!QhVo_C*kxBG?j|LN;;!lJ|0o>QjUaZ+bMuh51BG@g!1(k4Nn<V*S4nP8#iQbDd~u4qsGPS2=Fzj-Q+iW94-iAA|r`o$fkg(kwc4wD%(y-Q1B+FLwjow1*1*aD~_36n!=OBrCp2v<c#Hjz3(7;8<ns=~51GFJ7gH(67Vfwe;EdakRJH{OmnPw1!Oiz<fmM+y*%DpH4-vX(RzLqBgZ_-Rc<aiQN1Kbt?T6#9y9fW_iFt_I&`d`LAlKE0)sDV^*tD|TIRpXrvLQ6^kz)KGZTpIW41XYodjQl-me#bw4G2kVI1oX}fr+^_HIgrv5rQ!`jWQhU}n*fqLVuu;H*N@fuSe1R>(>3S!w^StUi?qd+4Ii&_3#xA!=KvgDTGFU52=7>-2y|CSRh5+x6>TD$LsC~=XC*NuPP$>UCee+R#=e`h_o$=xA+YV07zehG9pPq;TFLvHl!&a8>ywG#*{os1zO3xa1^o(y-UY*u@=8i{bN&K9$#)SIS>>oOp^Jwk+&(FBy?|M9I`Ruex3w0cB>Pi}*f1NPZcKvK|M^`7j(+*!Pb#NRPoWr>zv3YWOM43$r@J^1;rdln*j+9x?&xR#vW*Fi4tb<D4PfM=aj;NI0k$&~DAU)#q^xdkwGp9c?@cijb%Ima4b51WMPyK0M|IF-u9Jc<d^<YVXY7u!SouqvFs`Be+)%j%Rl#H`_1mt<~^(aBfxmhyWC>J~>TwWlmRd1yb0Z-qouthdpEc5(28J6XQisUo`7mGqU9sE`EY-E&V%4*D4CvuGrfR30Uziys1!6VyW$>pOY{rtSg)zR^PKI5CB212#JSkggpSLK09L9cI$ovGbX1Ww9a4TM64DTdRe&m)PNQ&UH1Q~_Vijr5j_`E)OA;e9SwWpq5%SECWDtRkoAPQIhu42ItmyF^4~fF<_V&lEZ-i!>fB|L2qDhzmF1J|Xf<41W0Fsnu_u%3S16W%806rAN=`P<$&DqB=;845y*@lck-5nREoT0%lJ~1!(i@c61Sy!Wp_w+t-AK|C@hOT_msSC0bpjP4#wrhpHx%j@lqKmE@gZ>{649dYYgVIUSvH(yh)%5izbP1)Y+oC95XUHRy~E;dIbbYSuhX{wnQJX7YTlFT2&2lfa+1vK7{O@?_X_Px%8Uv`YQUinh{w27gM$m=1m1@P@wCn<p-wyKT^k74yE&_){7uzs_^l_*7iyN?}r2lPl{&#W84z;Lrl4b2=?AZ{@RzN_U>Gm2WP-Q|z0!PMq6so;04GRo%0wLQ=gQ-wBg`y>9G_JBp9CPw!by_4btpOXZD_)OW!j^-P{gl)s|__`FM{cyULiOX!NT=G7)7y?JEMQI*e?Vo<6&cXTz+ucP^C>x`70S#IX<d<PKcy?@H2AqAeBvLi<#x8!IMifUzdT}7EqzT-{nv!sJK)ksTo%GC3)>DG7KS0{}$-0e4C(ipKf)Io(Q=~sqRZB_U5U5-GuYjx7-D=Eh(Jgyujd21!}hZ!>|$du{V&#-Dk0X!0^z4waek{&RSXJ&H#B$w&;x|)$Az4@-p!;z{HN_`Z&_o|h$S1H%k{`tA%BOR3#=!!7OvBEs#jY`pT6UGN-9Bu`Ok)x2-*7J&%u3pRLD~`n8X@$F^h^IOX6vq@#!?><kB3@243e6L0kyV%{lpS37N^RO!Rv)QMUKLe%sBjuRrDmcaOEIzXPYQ_dG~&~z)G^N#MAMd*zkAG3^fnVg<y!7`xpHX4gi`L*qkNJBUrFIBp^B1v@?$PnO4M`JG1N(^oKGsBsKrh_@$sGCR9fD+Vk^m0Gr~OM!+VAktMbfZJcZQTCu*wtBoFo1vq>}<=i%2p1#K-RV5-8wBvT{)37NX~H1)I=qLJ7>(n&?7iCkwc*sQQHcsHpK%Ft;eCkbt*#6wO`w>|fI%Ln!N(zD-@8MSw*LqtobkP_rE&-)IffK*!nVVaCm<Ax4`hKA=9o|)s0sU{y$^B$nL-m=#(u5`Yngw&CcMC+{;<)TJL+Nq`&%}hhqNhd16<Da~wv8J6qfOpT<{Rva*bH{_`2|!m?ZV7u({<mW5eUXwpFG?`${y^U(NvEH6f|tTDf9Ea5OPWuKjVC@h151;dr<yrU)Tyq-{>DOulG&rIYSx*%M(5Yhj0xeM5LGElN=41QZS<)3D!pXF`KFCB%~og{>ra4+6%APBZza@EhF1|(9@e4H541pK=e*I$K@HUoUz*mLrFxPG>(gsnpH_Y0zy&4NZsm?j$FCErS_2`VUs-8Jm|*MrWb0`CRv~SiG+X>vI>66<#5g;WTsqH^cjS4vjh=eSs@4yhQHpQ`tcCXT#xScP1BGIZ7_d(Hst<VBp<6HnI&jrawW$5Q(ZwaLX)J2H1g$Zlcmy9Y!o4@5nbAs@p@+7sSD}B^ygE{X_l{8bdG(WRmiK4PO*&j?b*H|`GOawSTKS${gqgpiG<d2?O4Q|C@kr<+m?g-xrb74<7ka56z**qY63)-(%+W^q%5!wB?x2It2oNox%^UiRh_%{*fb@C<>k6!!JbA@>g_T+)$<Q5%c7~yxg>wS%oRJO=m(}!HLHcUugt@G^x=R2oA9&1C;6zeWHmKwze~TC6^c(4NDuB@G1?RUH?9jr{ZY(>|rZoH7Igvf3Wr_rFt!gz<jfdt&v$I%4V``eGNj%J$@+zAwvoRl;@u;01<zvR0rhFrMlO|D`L+m?=I?t?R7N%%}U}FkOa=Hij^Jd>%xfgQ9pM}mQyq|rbbbg)8`iN>y<n1Q~woJlGodX`b;%lekvHk2)DDYR(PqF(Xb8K1h)8?aOS?k3$N4N5JRL;&Y_qYQ1^%AG9$juwi6#MzsuIX^1hjWBpoHAlSM7M~6V~_o&Qbvb#8&Y^I$*NMwx8ihsCxnM@m3P!U#c-dU%IsDFn4uM=M^`*M-!-o%oNtb_>25k_LV^iUS0m_y72xxB^Rx5jY13V!BYWwcX`h4~<{J2A?Uw(YD`L=_Oj4Ud($z`JX~JEge}AK_UtgU!Pm_)kq;a#R?5Q9VNlmqPPS$CL$}M^WGieR(UF#P+=G<H{wNzb#oe`oZ{GP(En8qu;2vgTOZSDxqETc)9PM&I(5vAz}=xLO+(xoz>j9d=m^)qQ%`lUMxg&H8g9z0L&^-6syEsY8KE$R9CN<%njcB@_-!|7A~h*O(u>et-&s`)$3;5i%B&s|@rYPZ&Pb?fU0dA%L+#j`$cD8%V>l13!Wyx*}=ux~mEb7nee2Y!>*@~XwCBu+ZklW8GU)P>hK&V)zLq(Ys4<Emvl9+cV4GNb;gTOfND>u(8GJ<n7tc3)8nPqt27@%G62Q_FQJMg93|&^qWFN?CiIYHI^XtCf9Na)y4aKFra8?(O6DJ|xx(`GxfC8ijCFBKZ}eH1+o8iDFxpO1o#6l8`FTRUMyHt|K)=wv`A|->vUEWS{qpn!fYGpL!;FRE{KP*_^TLmJA+oMOu)^*6P&)v|aRMZ&wQ%S%Q)oBP9q@-rA3TojcW%p#D_bQc{kb<kyv+NXQmf_!jFbiE{H$qO2>cpArtfVmXpQu3p)_Lh`7_nEpn2)}LhU`pOeIG-GU{jy(8j9hh-TlGRr|)_XCaV|CbT!A(o2tfxu#ptEV6c*Y_tyJvPX)L4u`(YBP*0L}8L7d?lE^B9&{Oys-aUB+LH#juh~Yh5!w8vt-IW6C#<763mrG?a`ph+#&t)VMhHlhYW7hEdMU#z=2SsT`+}#>>*`))jA^tKv8NnLP1aS10RO0S*-uM>LMp*nJGlsJykkD~YcR1*w|fd-_WCGS0|#g8SK9wF0Ou13~1M2;<DM{6vYY%tZ*NW*A3S43!96rQVFi)boow3UMy(^Q{wkis$rqo6^tI=J5#bt92rVbhP{KaoRQ9j}L`oubgu??7E0wCn=g2oQ8zIKJ`TQKTn8KrpIXspx{G&X0UR7Wa-e11P9R^K{O;e$8gwt`_1|D+bXNY=Ilv{7G40B^qr)@i6@@<yQPHuxgu$PQ{VMWi|(KAq=}8w?lG|)%PBjtQ(KZx*rMS`Vz>#NrZs5_ekK+1G(Ih7YNzwm@RYVbPT%Fk@}ZvRUo1jM^JX9Qygk&LPpm(VA2b)quX!}1sU;8n(w(ZS6Z>hJKDc2PwuXsMv;EVY@oYA|KU+!Xc~gxW!>~!}s&`$_ebTAkJT`G<{y6g&Gi|%u*N$uF?V)E=p-i`_BX#tqx&g)roS`x`17R<9GE4COCA+al;@S}*JF8%0M)JXWIA>t0y-lTz9df0*64!aAwlCC-R;wPPvk6Y?n%-2$7+L$N{*JfKGjFnMd!9IZzS#)VGoY^hQeW{6JF8Pt9P&jeXb$tFv$0&Jbg~H4bSK|rao;)WEDUi+VIrC;Z!4WF&CzDML#g~ae+q?N<<sh>);Z>2MefFaMk2h;`&=@PJDZfm@OM1BF>wF%oOm`!2Mb)D#ZB#d&go~>Z>o<?%91!Gn<u4kv{YM!&olPmuX?Ia>zD56yNQhhe;Oy)Ri&*t28B*2O4-a%c7CTj?)^t-b7jj3md)9NmIPe%FM8ef)e$cUbcyhZMZ~GUC7H*4zd7U0N!xb2-WY2ju4Is*U;FRX=|}5v4Cg-6d-XAxD$a4Tqq_6&`E}ydsEB7_ybmn3`Nf#U8kw~E#h&Q7TGBw)(CW$wMkB~Nong@(AIb4`>WuT<mRjM$aO9NSl9a?1DQDKKYB{U>JXcBwd5s*NRQ%w9oi>jPJI96^LspC;j0-J?Nbc*oQhM4X?s@F*6#vCs`IMS<WZ1;oWc$tbQ~BHQWs#+mI?tBbl~;Z>@m%~O7#lD=MRk<ry{N+xrN~T%k$*|+S*K56g}<~WasK_m$1k;X-(TDbjbUNI@wm~PM(>AS13!7Bl(DB%fuDd#u-Bi@%^y|5>Ff$h>E=>7BSoh^Y_`pzr)!WMmFxM6v2#h=(fv)(N&@31cQk6PjuLYI`kQsEdQ@AP-F58VrW)<Ea@BZKSrxmlRoT%(F@RJhoPb_RR{7%Bq7qgH%V=!-A`*TSc1N;UD%3LK6IooVN2W-ot3Yp_h6G1p!WH-FH0@~Cb68o>GdwOR6m@=pe5)ig1}+b<?u<{YXJ_ZfRpzqk%PI9=^p~E^npoGDniG$QZFW7GWJ!TN@&0f*Ji4_sG&HtpH3~?fLvd5@*oD>b_S@>?oMkBWPwjEbu88Gw>3(aotUN+z+zjI<sI9?yp8&bDB^>t4H%|sySfO9%YUyg6tMeDpQ;O%g24ILR>~gncgF;c5iUBJ*o@o+}?<vfB_v_gCb?&^5ow(+?nz|y5EmKxW)y}lMq~oULC9ZzcGW|^b1S4R5t3eOP*a}yzgk!Ebifc<~aiqXLgXM01wtmW$b5yxHVX7tIzFcwEo;j*D^Pulem>TpTSN&X}G~zmW(2~t&|AVwjp>dcBH?L01i1-GnS{Y`=UaseNN2S1XW#o?-bfvU(a?0Cp=JqtoEkOjfuCkHnIrn}_Yjgh2{nMf&f2U9EBLwV6Q0X8&!!ew64Dz67mAA;dt~&AcjDhe_j(fRbp1<nYUq73+7vvW)Jomfu^AUQA`3$mKeIE7_C$C#dyWirD!aNhTjlH2Hhwqnsb|i|POYA$YH?NNDQK}`@PCO1p0#G50anq>~_*Pe}Pg5HDZbi9Rs<ar$JOrS0ZiWC2a!jC(K=dSPpWz?p7h5aB%-6QA+{L3^OKJiQPHZKYWfO{Qzltns-@Hm^^OfrzwN}cGq*z0-8lhZC$>UqKc@%1^!#yVr+$o+4FrCTi#hLJ&VS;JPO$!Q-Qthjf-=XB8qPZn2E&SP%lr*kX5K$MUbZSGCljb$cQ(-d?<XlU8`_nIp>T!i;yHnf8a?vwZ3YvM4MbXB%<`nAQnF(fw7X7Dq!L^1hREwu%u6I6bJ#$OsOiQgY(SuPaiYLCOy=*3go;+g+%bzBx?bTFzOVPvc%w|?^iAleuo%NnQb+GMn+wM@0)Ya?$;K`z<swajX#<)8ts*F^VDVoh1Im81Eb*>${s&0+#$!YcF(x|f;JP?~<mCHm9e;bcyY}j8uQk87n#c26>Q*~gFTxG#)8v;h9hrMl|7^|>~Xrbqse{N7Ep=FT@X6sgRP-~e?+5D3>F%Vo%_RvnM8Zy88jL~>7nPHl&c7=NvC%XK}4@&o&C8LBo^JHAi$K!zp<AsM_se;>U`;tT2oL;?JGl!@XL~oatRuV|a&SjRSrIv_@k|sD6U00z;yweeN)r*tK^!;c_VGh={biPzY3)zCIR;}W0tJIb~4OPFU`q`A(^PzTZ^%`1i&p;K_@(Kb)lKr8`fA}Ly>QcX))1KFik{OIlYWY*e#+*N^wf=nX>y?%MTcXqGPPyw(^jNLIZY_nW58tZH=AhxUGlZ$tqWqvvgu(i2dC}b<WHWC#e7rNN!DGnu7@`TDuNVsyfyT1&vuhcRZbZ^Yj>1Ie$Qk3M$E;AzbX777Qr5gi_iSazTp><J21_cTeZ7(iJ5;)DE$X|fshy}gHiLm?Q5(zS$D83=KV`<MRhN=0HA^c%s@KO&IG3p`H9X&Bo{c2kxi-U!(zh~Ha3ElOR*N=NnqOsM=4FY;i!Al0<&1aVi9d@5lAe>ql$b*6iltbOVyk!}F4@K}_F{ddg@iM1&(U%bLW>(uYVCbS{W6R4>`0P9tUSloFWWOp;GnH9KV?qC49yb^%>{ER;+YveNi{cQZt}$32*;|Lsc`Rhty*)^!yE{Ib<<sx{r<<IQP-2HLy2h)?l&|eDnSa^aul2R$JR}lFUk8|d2Mf`pqk!_5a?a3Hsu?v89n->mOo(<$s3W#?uHF`a}AGj$m-eC!={Qbu$;0x3;a)VL$5hqBwD^+o|q=vn1|GL3oeyQcVb*_ia_=Oj+Q<A_|7-_b93)cFgA-%JZ!Mg@^l5{Xf^jz7!mF0d1J&I1nPhshCWw7!+lCEMX`i=mL}hNBdj5Y%o6y{1Cp$KZG~dc;F-jNm4NM1ih&mRipQ`6ew~V}!yZ!%hFLVAZpR|a7DlWRvfto~qIDP$5sx}@m}U&BVSF_w&cwB4!OtX`0mE~521k~2R!&H@O&gQ-txV3Z6)c&ujhkzEVTe3=NX0<n(O_nEBXX@0cc73du9LZMu9efw<mk63gYl{PN!H+qJcT8QPC0zkOI>m{094uTXySAT2%X2nn0X++E0J4l|8!RSE!&cXz0C!^f{m6c$pu8EYs`-~Fs+H#zRYR4Jh>x3Y&Tk`LxINHx>KsQ5wXbPMY(k+Q2Ea1HZ8X#*&5o&Jlcs$+BG*@ypc7hx>bp#366Lq#r=FWC+)*Sx2wSoZr(Pp8#V_cIowc*Ia*mlB5sN_-=cGkd?PwEf=YrVq?M$Ez?_r;TG|?Fg-?oGi@n$nkk|+r=A_HM9kEwxs^1~KYD+2WNCKV;0u1);xf0Q)Mkylo^8E8fiJn)yw(1wYoVhU69k-L|hccei(u_s&`~<bkpxhq*_U?Wgt%chxpOnG))Y2)shHfa59$8ftyx)kzlB^TkbENAv$30d9bu~ZvE1_=FP*tdJ^ye0wJm7|e7Qa=rR{Z2OE2~snF0?Y_y`B$OUoD5OOGe%rYsbFjg=LnQYc4Z;d6t3K=5lju?ULJfarKSydNKRbifU*~TML9f44QQ`udemjM%C(>-2h@fS3;Y>Wu(Sdtx%bhFk12ph_wEI%k<;)=c;*b#TGN{?v7q!+f9IpEhqv*YTv`w%)y+(dQ1;t^4kJ3g?suK(y(0>;}rIwV)$-Y7_u8xQ(7Vj>>o`T{A8zYv=o!EZHP2Yc42CYc~Z=EyLnkGL3exxqxG|qA%?F%O&pr&)o#l%6zwpg(cKw_t^{Zc0c@0iwrHvf&L&a>H&!GFo!Fb-B8PU6LpyAIMdM(d?ImpXGHu_CJ?gS~IF`P{fNPaus+as}PPQm!mAS-E7NbqT@)KRl6KdXRhF({4tgLy5)j2V5?;!KW%G=B#e>-k#N~NX*^}2(tUCY!fs|6*@9%IO}Q6-Qpt96=e{AR?y9o`OfwmG~QofD7M`1bq-R3+hSqO*E4?d)x?+0*K>j0?*KavP2E3CQ+MtX3nI<0}St9fRfkC7*gAx9b{;&U=;UY`c(cOB}ZbIvcSkNLv$+WdyOIg+ghGkIL$Q<}*ZMd#>pyfNH&1Eq&-oJQh7zjKGCnWoYXDwvFl<mgO0WrK?QnY|m#5txHgB;<%LQSc&5btt}VF1*E+|tT5l5VG7k%IvELt<NDbX&pws`%=d$HNo%<n?@W+ZX<V5y#tUsmf8Z`<+7sMGocl`PZcnUM@%03L8J7gwz8Bnm6S5WF%f@lPv_uPH#Hemf<QAP=V6P$R$F=DeB5=1QfGbqD|3PO>p}a|F2*Q0XxI2D6+tu=Wr3@Fw`(#=K=YCLcH%RLq02TT4fNT{X4CRxgh`?R9tR1Atv+kAPUA+mWJFcxUq|8n}rg-bw@d@KC^IkoMffXjE`iRYWX~G(0g)I1)LkCOB#@`5#6-&Bp3cz$PJnu}p7eQP1rF$86>g9R+C3t&)q$_z|QM}LPdCMhu`Bjrq#25%t!FV7A(6Og`5*;PU!8i0Ec<ZHmdA5`1#fHn4$k>RA+g(BT+S9=fy4Sp~Q~eqdHU6qpC2_!u?e`h^+Xcg`QO?UJ6!xMVS26-B<B_Z`{ARnQ4Y|8o7>>zY%=I@OWzt}>iQhNO^0552Ex27VJT7p<&NYfLV2NsjGZTf?CT3<<Wl*Q$n3w7um+{?UTb{_Yq0th>Z?g9d)|IVqpF}LaS7h%;^_JvkX^|LE1!&rBCikqsRRwj}6pEF4$kS^o%ra7tAR=3>kjQL(Us@Y0;wLa$?2SQm1J4CvqdwP%17D^c*A(-K;^UX$=N{JTDkc{ZR_-Ls9Y-ei*B()^j{t{#RjwWVut{_IpyHmWvx?{qa9F=e^1u+gRHqMWbl#qXqN}%oy+dzv{x`H!5++sd38;9Q<nj_ui;j;Ncr{?|u%|RaV2f#mFp?HF(A+OcOq%v(hv&`9Yns^=cbX&^NkAoF!9ssVASOq-lGZDr(BLmRpYY)s2yY1+$n^s!Di=O^5+W9QTodyZ*gOBk!SQ4P_6k@*r<?c9al;gPoFK8#*>Uk;z}}reFu!!?xtLqK=<plJ@tZiZK;m^_;pd{tgjX)STaEepO+mja(>VhqcIQGk2!s7l-t`w%7HGT@<rVPLFUosS<rU~~pu9qS6Ip!%K(@v0Qp|tAUSQ$Cb%hP@3-4CJyM|)90-DWGw!$>WM5+x0kDH?sh^%4m8i2KNT|m_*%0(cqX#xSNHB*KibSVk%KE_!C-i7!O>T9M-m}{cL`feu_ix4Yft`f-wldTuf6((y$wg<FWFM`$Y)oak!Y@*;@aNU-;F6ohq>bQ1-y+U$H%MG)Z0J;3D<`rhuzkcc5)x(nkG6y~O_PtX^iRsGG#Jw6dS}D*jM+*nS=at#?pi=^S^%NcTOMX{sK)d)P`HS$r|A2OPVy~!5Qkixta;SXcP9_A`?&NWsxl}Jpwe*TZd*VI&D|kw%Y9$pnLJW#>{zP-Wo}{*f=`4JlA~aQ%%$ez#qLYiJ{cDNG_H<m-G&nQA@^*`{tT&t<jhLgc<?Y#@*4W+z9c3(OxKT9i4zg7+0fAmTGh?7}pn6y^un&3CJyX=+9l%EVY79I0dl9vOf}Ya9Pc-9s(L?TB23?@=?Hb~5d+@fe=2km!H+JxbojQTuw*Caz35I8~S2%J{P4ac~vBxqNXiChg^$ij=;KgMq*_dqNldmS+RxicL_T+0(=iY>2sbZ+P?jnXI@Ndl0-f(__s$2Y9k)V+ozN8M(tjsP_C8K;eY!k<pIIJ+$k_f24=bpSTUz+)*gt=oB2l^#o*&!r1R3B`<jqS4L!q7IHXQV?7Ahl`tARt-N;u2eiWUYsbj1?UlsWi#@CJPIt7i8?RhnkiwEO&y8ouO`7Nd$u*={rY2CpwYomthIf<{MYauyrMou_Yi^UGQQHPL_b8)O+By-Uq4DnyrFrDa$kHU$?xX2mZWg=z8~>jXX>w+e!_qS$wj(C0{EXw*5t7K~L>`MWpRa=M-}0(bN5fq@wOzBvx4L)g|hO!fIJUA_SRU{e8E-Va-HtN>(87>bi2oamn5%U2+(pt-%eum=ZUZJQ>%CnVpe&VOU*tgiDwv%i?GTBDtyH<-O&fI<qa8z;Tn2opvWyV>iI7HL<^t&eJYH%W8+;6f&zj_o^o{t9kPi$gCVm$;ng?iGm4|`)7$Kl8qv1naRGFre(T1FHJk*%3-ev(QNIVvoqJ%dPVq2U?>QHR&96$Kr8&!dIRlZ)c|Pi5eF^!4M<kltd?+0Co%zA!IX;CHy68trkZy$M&mbIC09dmvz|@7qWbf@sVjfhOxF9n1LI~hkTZ?&z*~VcZR1S#rT~}<47<~pQ4?fV6Osi^GZG0F3t+lhVzI!kUa=My`+=!os^D6hKL|CgiMRn;fp|U_eI?9N6Mg0F=Y~>7ptc5DYeIBN%f&1~=7i`z2~VE(kyzjx;O)+|2+ypE1q$CaPT2gNL9(|7R_2twM$R0jQZ+M7-M<*(yNv!B9L3I-aMhCpwXs5NrwlBPkU9g4+628orVz_^@x{l_B!~qv3NCC3YXTk`sS`lEqE?vsYW`_M<Dcf6l5kYs<+Akw)#bKXf}C`rkWCm|v#ugvck<4#uA(DnvYDus&MI&5cKxzCE)|Oc3U&E$n^Z(k4pvuBR)S(ENk@u`-B~E&NXz9tMYtxf3l(cp8TOR7$Ndid*H<D`dw!?Fe3Nn%2MgESlXn*H`f;%BKAREB<zV&p$H*d0oR%F_>~jg-ei_*jG_4y%HHqq-3bCxWTqrYkKl}`yl{mfaA(ne4O$)UQ1!;0wzsg^_Rdsk9rwCU!t7^8^Y~~2=)-Ei>v(_X^mx<CKQ4uGrhaeD9x<+(p)2+!^T7W#^uf(kWoAME{AgWX;+at*RapOyV)?)AdM|>^C7m}H!i+#ygrMz95_8;lopWlFG?lwe}mF?&cs=p_gYV)NnV^H2kkjtiG*WWPFm)!LgR}F6m=3w93g+oYq@kOj_4f53@eTAohCVF=U%S&498=+jfbp<EtUpuZ;e-e_<rCaMC)>U;8%(3ZKv#wevm7T_AUEiK=AH=ghe^^&M9eQO{bgR76?4(=!WnJeEKa1%m(9ZwbU2JSQ*0O<z_Ekr$28m={ciCtDX0ogJviU=@)<8c+ql#S}*R(Hfon;p%l2xnStX&~JRYbym3U5D&{>a?-z2?3<zY`}5B-Hae#aZ%7-@X|N0P7zfb_PzQiyahdwMlE(Y({n*ysmlzwwMHyanq_TiorxGzqsRPogm*!z^-_9L&0^6dDwReN0Io|Z7kjV2xV5VO4ylV@fg;Qgh=?^Cc>}7Z<nIw%2w6Pa7G%++S<Ctm6=*5$;#`Ii`Yur>R5p72zzLmQ0K%?kGNqoc$rXN&Q*kNLblwV;IsXrvrMsKS5=s8y-)Uqare(i>~rB*o~;`qd&t^Wg}&*(0A)wmu9s^wO~S^-ZDs9!ubzN*(bX|~G(*cLM7Ua#xVm~Td&~0~?5*u4=Vfo_wW;Kr9b_zl4;gyc{+>k>p|~UVJTbwv3*sRIPVQXXRuHW>mTQ=M8osT@Lv5}t+_v6lEC<zqXdU{SyQ*4yf(LjLz7<ki63i{{4Rb^cEx=s%W~b9BFn0w~D=ZfHwxpG)-yDhJV%zO!LUC)72moaIwx>NQ_Uzv?p|RyUKwg2dddKyNXF7ck>r)9gW4bdzU?5q=(l3}>VvkkOE{0ZyS_S6zgm!^|2`OOT<xr~Qd!5dD!DGtCp~wq2-#Yeb?m~l%@LsGD4g0cZJ$CH48t7dagWTWkzp!ub0W2HZof&2ehs&l#1m*S%=DvXi-_|4lbx&H>vhHQrmtE?W&WerNmJ1072<-fc<JiHR2(=v_`a28)+jdv5uQ1+(eW6o&g22Lw1NPmH&$Ni}-hE-;h{0j<jAcC6ACoo#y?(O<GQ2O|Tl1Mv_!X0Iz)(Sqt|R^0ab;+-r*IU^TN7dx-rEB9HM9$uJ1?}04gPa6UBugaF<q9~+QoE%cE`nZ;YwDZxIuTeL~+MuZ-;EB!kkL?c|D-r=Vx%YUP`wli3=Kl)t9=CnO!lRm)Tv(^Xjb?5P|tx=-woc&Bfkii|4JE?uC?<aD^s-@Ga}IzKmcy2X1+ns5xE&mIO^Y6`xrGcwRHpJ$POdz9R_UCO>tzn8K8-CeVvrc-ZJHn~4WNYb-)FQtzdzt0Ytb#cLCDmO>~K4_6|5doaCzYlSVHG^XbbYx6*QE0y;#yp($hgqIwwKz1-hS4Drc>rVD{B*WSg+QoHnT!o3;{_x`u;bp*o0!T65+Y(zA(7Uq%Xg~MOXGjGhzAa#1-{}|jZ3(bbG}uI$XkNiAzca~O(Y*b#y)BH8&Bs3BW<|Lr7K2UVXQ64^<#$&oCTyV^b}pCZZSkGCfEr5D)F54B%ybX#f#k~oQhaqT_5$_?lPk=>#uafn&Y7q;%j~x5QVUv;zn2Nd(kpB<#W}CEP9#qPt#_DUli%u6n~~oj#n6%8%LJOjwQm^6U6H*SiN&3uN1G|bkWAX|2tZh8YuThpNU&VR)WC(eaAD)pOV76b_sKP>9C6m5hy8lLys((zWP;zz5{nQnK_vTrz29|3xD4Wn$Zbgo!_tWTT}k@BANO0$;hOu^cTdv1B7OU%a;N#$;Bc|FoA=FS4mWsV$Xa4=m+ftr7slMK=QCJaQugjk^R8r<>o9riFi*?#osaD;N#%;qt;zb47O}nivb{42T4E*z{o`<J61$>#KkgSU3C{TDs9)B$ZPUuW;um+!+EQllwq|t2QHwdfr0+*Rm7saw%l+;oVd0NqrN+wmplcli=^%Bc7fHW}-X~Md9bZ8lb7x*6vR^`2gcg)izufOiN(*L7#O`yio}_tUCq+!|OZu)$>^2j^!S;$VPVRSB=Qil!V(NH|<bGH3!WvX03)|&)>33hx9a)}o88KrRV-g@~6z+2#Ili$gAM?BDiZk^(N^z|uXwkEVoty;QYbOkHYl1#CldhF3mCOCM%i4;adP7&#<W3HV%4K_JOyLa4a<wkoTLUFCIoy&#mgAfDC)K8XpX)|tWXfcsyHitT&VlA^tr;F#<ng7BHGwK06O2)BPnTA*;l3!HmJNFPreZ?x={>u5@0%2%fV(H4JF$k~`v$O?k&X241j-8xYN%13q?q5<gw8zYp1~XXPK~MPx-(2#oPwP}0Tb-7tV5bW^%+l==K>_h?E$l9tE0cGpRG#)KbH`0LDQFP<ul)u&MJ7iWo>G1JrnfR{JJDDjJIWvNHf9LKdf|(CbF8mM+H926||_EvX@bI5WM!-)zeRxGC$*)$l(#iDe@Qil>*PY78!imUvx3yz(FCKsk1vM5eq<;?XIvOhAt<}o^JTtXkrEJv}Z~GlLq@Hi7G_<FB&XpFSDIY^M~-3NHM=m@CJ=zD)`L~FGI{0*tk|*gmnZCh_&4E{&G;y$&{mR!~MrRgvQ&FA`gC=8Md3KapfAAuznikO~zO)F(90x@*C+Wt(kKF;BD1SI8F;7Stm60)GI|9U-g*zi{TPkYDgKXA9TE~`xjZ#w~H%32^JeCdLDzvan0e4bGs;mGX{4ZnZcq<<Jr9D;wm4r{9HI&FYcOCj+Vsox*j4{`n*8KL;hB4XDwjj9x$=i>C-z!Pg36#oMfOqLhXOB#53t(vBc$~%f((oOb?4CUg`BgI^DciZ}^8;mmZ$i)q%uavc%{Hh_!mJ<W=Br!MxEy0w2CbuB9xr<p9B1zzafH9unk7Am%eHXN`cwhbVh)?H;7D#fYb(uG5koM3r$@=;XJ68|f5IOJ?&%!lK>!eA3PIP*+-bg<BUx#%o-?%SI!;v}s}HP5)|Ij;Plk7)u18$UPPa9cesl@o)yC%vBJ}1fx;4=8A~MwtClUMo`e{GGV1qQXhF%uEa7;5yHGagt@2dCtHTL>)c5+t)_?1$0@Jtd}sw;6^LIA_A0UECnTqj8gs`Kw;YB9ECkqvcXG_W*Lrws((88KWGK3{OF;`05m7f2_C;#%Jub%lrY96*am5(fd$DFS#m0#PYwnjoE>2F331(u><Ko3Z1kOJsVY^|rk7~B1&iJTiIen;c5Z$`)@bh8L=4=13!s1}_lbg_l=xQR$!7KJJVb4cK3zCgbObM<_@fnpC!Po=Dn~8mAI`nz{Vo`W5kBIioq(|pBJ6%7r(i#17>!MJh1YM-|DEpKEOU<GR=l!rzlcr-`CiamJuz(n~e6>EVR^iD=<q1b4rcUQa?>;x$5I1r|qQPKAI(h~gETKVYv7;@xXOYfUzO=+K)4Q2mgzWIu!H6XP);`UUWsEk$PezdYBI6Cy`?ty|AZh&;aoYc|x8)B_uGXSvH-d@Ymv~+u=04V~Zo{~~`~1PE1y}dWL<j8Mz8jC}@5^QfSXMto-Q4>h+*7D+*lzCm%L;riXzkjFiVza+BTmL2j@WSZhhoe0DNbZ5x9%cPM_@4e51YNeFicI4`-a$T+h^`S^tPNZ><D8giv1VXHewqltCzgalq#0~hu+rj4^0m?d;LjizX=QAZUoK#jIY#<>;@A(Z@omHGSA!pywRfelg(3Wl17)!zeF2L179bye9;Q1FMrZuHv;{78;IWX-dLiIt*=k18_xBI@2=S|^No3N|MrIfFZV`N$sf*Kim@SKw?a{QZ@;K@5a9EVH;R%ZwL7nLM0K-}<08WCH6x_-xU_cpLqXS!L_~No5kCG9;r&KxBHRRH{ey(J3sRd}|AVfZ5jS=|zrn%-S4-L8)Ylfw`11RI`1x_As|fK&6uLcxvS?iH_+_tBO3?TNn77NQhhvET-+*#gTK^-9)kE9I^sCLr;<M%^_J2`6!d%1I_`{$}c~3O{O$I%A{MT+C!?9z!dAtk5+zIy`ZXWZFYeD8efBc)Q#Q(jvkK0Zq*nqhhaw$6ZiWfe>9JR-5=hAPU>&H}pc?sXq2F&rZ6sENHIGJndvFz`Kesxds7Xn|a!s4^8<--U+-7KlvC!=%M?8)(?&vE+`OS3)-wcUN#`ZE(*f=2h9yec~WssHO=|N1Yno52<'
EMBLEM='c-l<8XOm>vaV7YTvq0-E*;Un5l`6E>TI=`XX%Skc)~dAV>TZApNq__0Ktr(!Nst^4XF0R8JF9HX_J8g1d#lUVEG#S{GBWeUarfiL{rbI;a^Kl%g@%QVMcucodl!wswCbHzT=Tl$%B+q`u6}-FtLZ;h5_n}&@$?JMS;Mz_^{waq%o8hlBm^HC$tOnaSPVYY<Ij4T3pIYy4V}u-Qz`P)PCYV`FZ!7WTI{GBPOje+l55-T$Ywimti*O&zTHj;w^`LQZv^qjkCphe=G$y|=|}Crfe^;OZb$CdL-*%(-=&^<WTp>=;JFgN)RHIN$gvnc>_#rM!~-*ZBt_>n?|vsZEPL>YM%7Sa<L0rN-fD)%6~CEXAC)}gvU^{Q_47{L7B%0n=$_Z{e|`ATv>KRH{r#e6_3Ae!Re*pG>l>H7Gh9#AKd$&T+tFDqfEV$jLBU0!mE8E1Wg{>yc|Et^8<johT4JZ=eQ2cc+0XUlxe|M9CimO^dDU~N#rJ`gojX@?@d>=)QjI>f)8W-?xTM`q7$EEkVLQ9l%dIaPJ{SUzfr*j2kJsl__ps>PY=r>Sq80Gm`S1y08wc7??98iS7MMRW63_eDGdcP|Pn;^SNa%@~eAdf8G3j+cTJ+u(Q|t4Ze_C?`uHCjDe;KwOmz>iY85d6nCD&%%d#c7^i=C!_yX9|$?zUrVyJF-}2;s7q6~}JF`?Qxo>;zBc7|e7cNAaPyo4#EkeB6!9n;{sYSM-MOUja&6&ETNuvGWcyy$1X@0aw|J8}J8`z<<#Qk!dQvNyTsF9IMy9F{_9020*=NhNd;|P9r$NuT;Ev|FRjzuK@pP#bf6-`UTgH5XCENSHC%{2acu4ekTBU;g)-yz)3d@pS;wQTg||^9K|cAT9Wxs3^)AfiIobiT!rVqzSTVNcKpHZ7DWM&hyM=>j-7T8UW!+6{nL72-t=$Wc;~U1fCb@@&j<O(dUUVpc{$AEZ$8kI7iw&;?cb_8pV_H%If8e>|94xytm~GNb8fZ5z<;k3JP<<&EBxinCVbC}|Fzo=jw+t*rk^feg%J~{YO)hu>BM0*FYw17M;x8WvFC&013iU6*z1Jg{Kwt!vhIN$x9W6-hjIe=`|i98=bx25T5{FOZ2&a<i)q;nVBz_rf&&i_2prOBEwE^Y&8)-m(L4PDoQ-aqt;hs!*$VfIE_gehA_QOsx>Y=Icq2_Nx~PXjE7yi4*MSf^5Q2xmS&DG{;gfKWopuP1;s0k^63nnucjGBA!7c9i2oVJECuJ905zY^gfj|DNp1ik9(MtRS6W~X95g%k!ajjo}`_;Gr{@H7KAL@zcy(9&Kg@|C0rNz&b*nZ20_rU+pr668E6vMz@%4{s_fmz*i$gU6$kG~B3XN=qq#PG1}h8vt|iG3jq{(=8DLwBXLds=bhFA%v&5#WC&gXJPeVi<PB2gHY3)ZB2hGc{pl*YR-%C12>?hx4j$UyR#%=eX*#a}H4Gb}KZgz}6lF0z4lk*lLplkIOzQvoWoQJa;|-{&)lVe<QRlL}o>Iui%8M<862y@5lY3?uSKy|ANp9dhWcBr)MfiCIH_CyyRVC2o8y$*lq`ph2V)2dtm2|M2g~rw*O2D0sn;a7A^@F4E}*D0&OrJ0ADtPW_ksfz-M3%phSj7cBuK6?V$Vi2TyzHhk6XQ{%l&gl!M?L{I7F4jOaTS0vCD`|K+bX>)`*F!yJAD>&I8F$yo>Ze@6@-;i{Tm{KtcCWYP4^;HY)~KKVah3~o0(CvyBi3@+Q=X7FP%xiPM~kM-1n9N&|oJ8E%9DIQt%J+0EKMD~p;Zqrt3(Fz{vnPJ5}Zw1x#M$B<*Rw1Lz8lgeS)5|;Y$G73kdDoQjHk`RfMj=$;{6KhI^?N@4VA+b=S>OP#2+kY+IoPS{8!^_xFCs4RqdhSO@&_A_OD;Th-+I^1Zya^W|KTLu|B(p5@DveJ?5Gns?1qo!81M&0KkMhg9^C)Igh&wZe@^lMd9&ezs{nt_Kl@??sTux{r<8PRp8Fqu1E^lAaK-3jGll$nB9b+ce_`39jvs^o)8Gx4YV5e<MH&LzC)aMYVk^rAK9mox4*YRpu<TaDhqOMfc#f3BtnS-tfqz1q4ga2$nRjzyxzK4e`i8A^RaG`+*)n<)YcP|IzHAI|>qv&E+M;6X`p7bdnq)}rZl_+YRVou9KdDE}oXgHR;j5#Pds%fOz(-Xt5<M6R9uEEiq#%D7Xn;(5=Ywet!S0x{v}<Now(EgG(S@J#d=0emD=;4dt(SM~3Q_!>!2PS^iu*)<&HpgLg^>ct00jAW3GtxCfdH}|kU?A^L0l*ixMg_tD)1-pYu<xyl#@Ih9{0$<umvJwT6O{`N?t8El6zQo!v8;=6!Gi$JCCjO=hFi63k(YX2khYgGnRip8RefM|5`~<6Sy($xC#CTbIu!H1S7|PUyR~o5(AW6huxTx_1Nu#B@2eC3!<SKeMK8}x~3?b9mVdb1G%?Q%t>3eReLI%W8CY#8E#!|&{jvHHd2g{W{y;IWc25FEbIMdyK5+NuTvc~Qp-+qRE5L4w;G;V)ekU{0=7G`VbKHr8CCqN*S<M#gek)^odX26YD6_d(nx-;e-JMRQUb3a1U8$bphBzH1|<jl|B%rOC}^MMSzrQgguH=Dg#SaWfsR;;jN?Zz0rU?P!m@$C69DnT?ZH2w1$aCBAI=Zh@f4wfbiCCjeun;Z+<fl^`F|ANej)}x9p}zusLeD&01>g@^nib08suMOhetZeFzBE3#?4mj{<Pv<wgOuXFD?~fwcm~Q3yx7MX>@90TaaY4tHP!G9nsRwnV{IRIqT{}#T++9qa#~@v>_OR(rZh$VvJQ|tgxGAPGP1_*TO69uGyCQGTzg*T7o7UBm7NSAIMtI&`h<{8gvTFb{w38l*&YAV6zn+mb}oPD_04BBehC7y5w25f}2$zG%ZZP^%9H%z!AkrC<uyqjbtkPe^_!pw9-gM@P9B5(544^93OM16M`-9$^$EV$eo|?j{$%14@4Tsf2R`$?SS@4@iu%!HAN@15bl9L&%dw*t^`!Pdi9&n2ibEu#3XL&+q2SBI|H5bP>Wp}DJaromSVvFFbdKHWYR$=7+d{7Ogm>)_oD7am_Vy6h15W5sJbP{hHlSfeIk(qPh=eqJdw4btPjs0e?FKW7`-`O?5cf+<Vezn%uF_3!Bf0VWItl}{g!CXcFr!Ier^vpMWxT*Z1xvjZ79e+yjjr)UCFe>R=<%RR{~n{-n8mN^6eMB8#mvXHbMZObZG$!-?QJ2Apauq&A|3tmy!w!^h++hJ}36@23M{Q%dSH)2r>4wmqQ3ZLckSC|45NZ*$Ebc2jWE_hTM0|vNL{~a^Hsj2mVOG02%y4I==x`5XNKN!w`5KDFC5?8&VkXU%U3!vtAm2?>0P$tWQU|({Auo^uwT#;)n%ci+=?Ef%3<HLByR%(eT<eF|oGS3LwEP)tc0*$$GD?_TkuYVBjw*L%;>(n}Puh0osqg`1_y!>W^Ri`cI4P6OKG!#C!05pbGaU4;M{5t+%yCN5=!aZMr=C@~eNsFaGeSzk%WK3hwbE{8?^U+%$XEl!u}=)MdqP75bIPW|LC0<Mx$tJ@{IGHbU^mLm>wK-w_kY!aP`ZT982AX(IsqL7PxSzPlen7G7v^I5~tLkUy5AxCbB*{D(5hHWW2T%5Z*2BLD*YK@0JXoA7_CfJiF%IpA>kN!bnZ;o$)C0scq?gn!us{j+-IZPd1>-2gLj^0NtW&OOwkyv{`}hA@QxKkubqjVVpQ|8W7ywX5auMz;{{G@BrH5q@h<g|4O=6F`caZcpK#z0nr11*-F{<1c>kyPyC4pMUVPe>i{m37})%JJPHv4*@(S=CP(Q3Jig8z#qYn&K|r3{`jpQ|Lm)sgG>B~n}Gd`*&CAyU0s5`^l2Nmmeirz*7N?gt8YzeLGTYr(`Fd{KY?&6d!U6TH9z<NtwxypKk9-d)3M+mD5Ya5jE~RdB@!GJ!rkCj&9x^$Du>|zNO_Q^umW)7)q(%+6(rwbVFUL(?E>c$H3{dpGON4<#_LCN9Q?CjNxxs*K>mH+&%gvH#B%XZ2Gn5y&)^>E2Ko1)nZ{+j=w~1RAapPF#DN&8B*TrCfY@(}W~*yTO0OlDvNaQtH<dwG>q|OWf%`dt0!rWd&JTY1+kg4lum1$20A$UY)LJTD2l#M!xUs|x0ptaRXa~PuYbv0fpZxL<U;XjlzVqFm;I9$Xau3nLZHF5Ifx^w4bk&}u+DPbHZ&nv{)3B0>WWNG#cLL{G1u578{zsmL{#>>rJYVc};#5;3ZB@L)-n9Vy9|bb_2ZiSa?=Y}?c=%omb_@U(ScDtph)S3!0s;8@ZofaPp}0oz<$;sK`MLh#%n#?sD~Jn31fEiMt_Q$Bj+^fS?Nj)<gj5oJHOM|T@HB{w3}Qd%_#RoQ3pMgUi##!t4~@jOR_qzN#F!aE1@|%|91h(Z=L8WMJ+M#@*y0T!>W(s)Zymu#cwqMDnl%>Hfocpz$?QUi($k)#05<S{uiio0?X|jg7eaKhgI^Sg`TLEwA;|q|8_JXn0js@E3L0e%6(Y)<z(#nHla;3StajNhcy>_#mfZ6i=*WvA3rY$2L$2(!!-KLH;FCbA`<JbV`}TYNyyLh_`V%@6@eZ7y4+`XvN(}xFZv-^~`Nvj<gs2!gmm@&TcjrSQ_J$7>#Op6OIS3!f!}(zg{1hq$H(nZ`;@Fj9u3PUvG7}d{^s$}7gHMOKXLj;L4B+3PEIsSS&bpBYa^w*Ns-9VzY8RfV51?WA$L9#Z4>|3;0R;Smo1_kO0%Qc(0gi4A6~!1@lrHCnH0U<wN_oeu@7b+gt2yl!7h--}Ezjk$Qp-;CZl{vB6j7E`Mejp`g5^{TVKQh*rZJem$sPFba0B=Nj|jkypup>rK5WRQq>pu>+i%9E)!<<#JO&StY9;bN=*Cey&zfN)vj#;pt9qe={P(Xc8xS@j`2R8E7SKEH;r}4sWy6P{0RBK8_~QZftXOsk-@giypVmBx5w8D1ILN=ipA$Zw0(^u3UIG4yvU$@_^{<_J0DWa9PNg9H|DhHE&wy=6{mS7-R{B`aY?~EDvRabSg~y8hPS@sn7M~Yx&oeBz0<^#}Ap+OH2}8K_csSPEm8Dv5<zkJPbEg|$)LoBJPIi39T`ITF5o>~fujzXLA&0s{K-KI$Rg<{LLoKV9A|dCBT1k%8jwHwmbgT-@=bVo4uW=2y5||$U6mE|PJO+u=<i6Y+OZK>{j7D;MP(ki<%%~_J3A!glkK`n3YAT9RIM;kub|c}sGp`5Wd#K#^r~--uf7~PY0czBhkE{&H2R}mQ1^x$}0CYRyzj7T24~iR0>WvWplk92wIS~!0Nk#mR8~h)Sk@2_1$olnnp4h2NH4gs=y*#rLmvRtA7VAI9j)cIWo*ya#m_z_S=+GpigVU$q`{6I3XC{jSeDL0A6HtH_Kr*lKSNnEvGEl^^SXm0mJu$M|jc(UnrNG^0@D@Jxemi)sCQjwV5kgE&;{F(KX!((A@ELK<)3WPSOQUc;l;V2E5x9RH?6Ii%t)gq#ic6J5Pw7aqB}f(zJ+4cUj`?HUKK=IJ{rKnqaPj=xf^6&NR56k0hn8*_wIu3gl)WGvkPp?oB@g%q;Xn<gY9PFJ9nrB>bHo1u@+adm7@jvd&$YyMJ9q&(sv!xIVyD&+@+Rw;C7riW`BDe6Ogzs;CUtvQB8Caz_IpD3Sj*_idr)XlV(@>@ohz@#g){1HCSk;<R`QV+KkfRS+Sv;=xuceC-Dt~T=3Yl4?a>mgAAa%oUw-w^KmX02zWvuf&@B*-rC3uCGTwl?Ns|?;nVYvF$S>RN5H6KMxEo#6Jwkk~m0Ukj5?gg@up_=U%Z_t7b}B()1@K{?*x4h&4-?EPE+~gtnTXWPd%U;bn^z&K!}yz4&Y`B(MyOuvVWXbZ<t_|?B%)X|*`6accjUpr$&+7w_0K>4*>8XH<!^`6-8RJt5m#3mYpN|(bK`1w(eN*5eZ<dtN)!&jzh86*?|v|C!nYH=wuS!TRWLPPTBxV|P$|&l2h<u3?^EYIii(N%fAAOZkw--bc!vA`J|iMHJf4#5sd_fa%ARq_qo-D<b??TFcOSCm|FPgl5_vhy9xJhDNVR5krZ!a#nq<@kf%hgdD^4L={_1ak{Kc>S_@gg>|MD-tul5$CIVEe*8yb=@sK<x+X!XEe!?V>60mfZ+{c!k2!`n@6R6=*bjYwXPdO5`PVJ8TtCGcDRdBsWnE>Z#!xD9j~XG^>21O7A8iV!m!a90f_ZOJ_=ZS?Z%{YqdaWL2@H>qe)GqF~ZddOODtfAr;7zxmytfA!U$t-%s;p^`uv)kOm`N!R*4RT7iVEx2pNGpzVX{FlAR1$N#UU%xqP;i~+k{8<YEDR`&uer%<nNP#~zIfX_WZ-~GmXLQYB5Os9@Iw~*t|FYqqlpK8hi}ODo@OH#bD+oC>u6UpX!2g?_(8`r>p!nKrdUzA#({TY=_|i(wbw%k-8?qtFRMs>FyV_KF&V`u&)_1=D?DOwIoD7DGu56m!_LfpYpv@~TMsC#TfS~~(px&%FcbmRFDO&U2u0`*kYANa$b;H{=7mz=bV;5@Tk(t>SLQH0d@G%#)*Hnpsh5vhQzXSiDSG?foLCM=IxS-*;TH!@AG%P{yx#v}vUG|SP!7@xF2*sE_eDT-c{r)dDch49%_P|JrF>A}V(wlYUp=^##Ntz0IU^1+DA^xFJf&Ziyh^$;2Ry_x8FE6ZsKjbAI)522&`P7e#JP?ArO)oXaKtw|DOrq?ZcHfzlTzg^^{6p(pbw3xJJpaN3u*kAT_hx2gTJgb`W(}Y7=6lfpF!6;FM%sPePw$Aap`jynf;J&qpvGlm)DU$lh>S5(TT{?Qd=P7<X+1+|ZONHg!@Jw@Z#I34rf&do+X(E5RCMDq4tW*R3GH^na>~(&t<p*jlNL-lhc2}wz=w*Pl^uBJ6Dxhn_y_)vdt86N96)I~DSLoFq&vXZ)9X~y)@Zd0EIKJu-W-=Hqv<&ha=mF<Mt=sG1lX%h1tCCHo{qc#*)|YRB_ks2r7EdoA!ij_<BHG9tix}O%zAY7+PLm}z#5XMf2p?saF8Dv|LnB!l<>zz@&`~0hzRh1bo~Zp-Zm{l!Tor{4c8CAX|;%jz*fVz-HE_w=CuGS!9m&K{OCREtad^#?BuZ&xg0h6x}uw-rqsiAB64|I1P$3$`sQ#OO0uh3kmzz-m^4#kP@EVdp+bOr@ZV>3`j3a*2*LqWv(@krh03w*POzI;Z>Jo)LS$B2KVcI3T#3W~9~x=sZCd}*lL%^jC|vfrk)d^DEn{Szq1Eg2dT6f`U7(Du1!00|&A-zM(Mm2}?<Nro(DOS&eBKBnncCHm(W)x;L}1Pj@t`rOMr|df519mQjLK1gpoOw+XUEl$ncg^5;%0U|vT}9a2J&9G$8N)e>wMbF(c-vHod;SNlA#&m4=w1ED6$yq5>x(-tX>=DHwb~M2mDEDzZv9#z!$t=f^B9FE4w<Q6^Fp6;&OiUKI*ThM(kWmA8G|fmL&yc)UYL3W^c+H1-NFo5NaHAFgI*y>`^WrX(Sz+P4}$oK2hSp92#c39Y*xQAz9rKKskdl@PI-%dZ8sZTmDw~UO9A^mXJ`en`wjwkbj`3kOj_3R8uYaP^V=+_zx(E0=60K6}@rCZQxJ*0HIj%nb{3$*SGP}LZdQuyqCnT0p90dBHtC(&73FdSrY`QE!pt=!C<Pf(hT5JiOoI~%5dm6L!VBxicwrY?8LOxTGH{+q(R({niu$=vI-YBAdLEVUyPoJA?UPy%D*Arqrf|ne`6arQTf8VkblAdv^G(C-H70^0A^m+JiB5{iQj?$BMPQ<&)T)ON%=sf7$sFT+j3u`rsV{sllXO|&*ii^SP1%f(z6bfjQ{qBLSh3lU{MS1c7ls$5coq;Y_)>OjKJ+!j!jt^4kxFAQ3&md;ZAg=l~_NJsIx(?PJP7~LIC`ODBf)c*)n&6=U;dZU#FWjqyBqWNUnFHa_sJ~?6vdc|4=WJs((<VX8w|#4FTxy<z05xIcwn41zfk@8#UrXxvlEGt}$)>|I{gU?O3q}M(t<=%N&X2{H)@HxB~vurvIQ#%yY(OKh9oHfDq=Wzo38MKl@aFrJ>niBfbO^y#FEipPK)59|E7_kNnH~Km6%|7{OCBvx*WA`FGI{IB5Mnb*vYA7AmHZAfoU$Wo>{6h3ugo7i)z<-s{F_sdvuJ?3o@<x~_Fo&ds`STz2e>VT967(>E+S5CSAo3XZL&Z(gG|ETvi!IpG~41pX-pKR#BIj6BmPG&~R|@)2p;VYeNiSXL;gasAXeWcb?!Pk8ml7=BJyz7C0KW*x}9;GcehmcwWnt4@oF)I(@S;0)8M+se2$uD@-h*M=qENUZhjF}$7D7xWRTWA=%9uUp@;NxD=Yjym~ion~DI6&JV#uphD|Fe-kn46VN?G2jndAQ8i1p1>kPkgt(_GAcyYu20ME6D<w@2kh|ntu{@YpdwaccV~6@3F#l|%M~2pAE?l!7;#+vi-*JN&@_;0oAN+n?J`^#E)tyIfi295pbQjAJF%P3hUEuZ9EDOfe7_xE-D&wj)JJgjnh(A)r=@?lm0f4^C!v0BeWw$qbvnealGtnq+L8Me#y>}5nA8Qubqo>+DH!*7daA~$sA&^%9ZE53*w+2yTFC$L`$JkQ@zCT$*{da2P@>L|zl!cj4Kf4SKZ2ja1V(0USa5=otgOR#?<$hTtV%2RQ!%e8nyU3wd!qH`U2VWkK=_kt9SD-yZc9cb5na0m3tmuSBDd#JfUA9EB%t}1b&3l-fM9sq%bv0>9L?ugsg(N;+yEsQpTFXoANbE3UNgN0`dv1W!orOIagq2SPU=5=d;<yBv_`lp_`hzB+3Lv%gfA)s(U_S=uiqP7^lNZbWa>vo5}4;aw~V51vrhdD_$@9N_>ZBx#2EY^q>Z3}Ee_=b*a=QT^;gqd3*4zk0iE}N<*a>D4iO-azl;Z)b@!?I^{18-d<lv1zc0LUbxN~UZipO|OTZrwrYM?few0p=3UV>YEd;_CXy>85Lx_vjYj0Tv53FOR*O$$Rm2;}HT$lQ$Mg2e^4>#jYTD|~8jV#sntle9-BBx4}5C5FA<ySm-In2{2PLs+mJb?Z@SE9#Kly`@aorCwO|IFuq;6HrGYKjt)dZ8Y;UoW=-{AuME38L(!C}_uW>0C#p!mw*hC{?L_Ud6LDl)h<Cdz!k_O+4!*9&3@OH2;%8;Fkh-wSxChjLa);=pXzkT7qm)!3+G6?&0>NzFNUkHNl!Bp=}|gW?bN(d5wx+l)5K0+2V)z2McY}92a0GPooAqn^U6o3o&NqT+y}b<C1s6=BB_oP>JxReIbS_U|9Bm`47Z6{EC)(>j7vX8gHltHg3G5rZymu@cJeZloMRk7aO#EBl5LT2%#BkhEMr=1lgh^Ambdh-OmSkTnw#!3<}3=CIPTRf71L_%Lf;FIV$26fDaq-`WMcRkcSm;{aWHKZ+H%h>kzjfYI2@3)kpCEWg|GP1bVH!PR*-{Iaoe<@t0rx>JN`zeuvgLXt|JNr>Sa(N`|Iiw8#T3ij4En%I*u1*y<HEN0V2uFYYH**aDy0wIf83TxkBM3mM>qqJ|J6KbK<rQWW~9lXk*J;7`7;eN2Nug#TXC2Qwif^Cee+&zF$kEk@SmyYt?X7O-g11SwLdB^B=;IET0eb-i<^9bpZYz<`>}Y_OyrblrMiPp-^r!G7L_+%d>IH>=)JEn;>Xs9$8Jg^-jlo__0xKmYCD{NNYXcpJHZG=|nak`p`<*$^g;B2fRo?MJQ0+75vuwp_AH{uAffnd_gOujda@a{&ibG2;r2TP$1tLBY8zfDcKC0-0VTZs=q1Axf3Qix<EC{lEU?mw))_ul~5$ITehFVGpOH@qv^^QE)=*o74b#YA2uAnVn8B>$)kXHs%%QsIZPu1@j}%E*cQMD23MGx2GDd`vB@KHUhd?K>^|t;%oKT3avqa;ZZh{x2HfpNYF6ErAcyv_*RKQwt;`Be~V}>`$PAy^mAa9AWQ(~hYG@H0sgak0E7>=q0z(w&6zCQkzFB%T3}f6e*FGlj4FX?*$YzI6{6Fc_qdy)`Kyv&ZdF7GA*DwPbHDx*J~;08PoK)lP|*5<G?;6(<8A;F_gs&H8{zN}W&j*1kA|}3C|jM6GZh*^EWa4!5Tvj&$Y)w{bN$2DUj~IW_&?;Ijm%hrXz}*4>x)j(l9i@pw`I-f&Gt^8{^-l!;Tpd9&7Z8vwx-$5O65R~ok(${7}VFFjA%yUkxoV5qV6g9Zi~rv;1894+yzlM@fevGng{hSOpl~Y?T$_u7tET3(QP4E4}4q<+=g!ee?C;kn-9PrhS*~*I4F%1Da`dJ_kSzzMrkvli76T~T(lxe;yz+|vrZ#qz!v<E(g1J9PeDhEI-3iv_*SpKW#-@^E}AsJRTVZis{y2JlnhHDG3?f$w1?x(pZ)qz-~ZyPAOGU_JI9Y9HaeoxRY!x~cvC6wwcY34$WfP?oX`3>8VC{C{DT;R{(OjxEYPRm-8t01!@>qAXk2pgA%_w5MqHDs3)eF$Z6JR^8qF&%tLV4HhH1^a_CzuHq`~0w@u%PV&JVWs&eh&jH~J@f=|YR{wt{T_%KvhhMT!RtQT}cD<7-ztO#f^)P<e&6S|PAEFqu>!uAC^b!9PP%S*QeQTI>j!qTwmJuGb>>A#4^^=Q)+SQ5t*hP!<LS?XrF^icR1T=f_9j5`ya=2sY%eDG`pRPa{3hav_ks7`Y94U)E{535fvi4gQ}|b>sEky<+8Dd!4wQhae1&%C6le;({{rxa1yI!@6c_#%Oc*^sm47(+5vJ1M7B;p|1D!-ds?piqPE@q8HuRZkq%H{QsQV{z1wMW*TmZ2XAJCfPcbyi&pSk!G3Oy>rXHM_-9a9x2a%UMa&L!Yp{q~Nt!(%kAF8Zt)*&HW0Tie)ZsDgW4rjgmwaO8j=Kl}Xt3ZDixxm%^wTI7z&{z+&2HMU-wBP28z(YVUQj{vMsO2yB}a3Q@Dt#Vi#cY%Zc#DoZAI=^!}oAWc!lOdsk;)!ZMT79pN49HKk5QhGze0>4c3Gy^^7xk@56D)10_ilQx%_1^Ut2`W{}O<t`CczZCbizv$zP83XK;|s)4l|Z}&^SS=nb(JwgPvQ>W3y0UO5!R-5gZsp=BbLP)`iIR^i$`lO@UUAYg9ie!AGkR;e``QZQ1{P<jF5-q{Q1gMdZ*aAIFfczU?yG{#RZ2l7<8>#zq)&ZDQ-F#peEV0@24$1+!t0?A#&oc2@1u$V#GP@#_k3E;GmqzlW<NAEo;9hzn27o+DjF$sydVs)_>sP`5;PyqG=p9-3^;l`0_=nAX1$)^w1S1^g!bl<i^8Q0RwQ;P_;>9srw&tGydKUm2r+G+kj_h}1)G(|#z(1htl>7DwDV19E(NV>#XV#E;A!*p0ziVC(!T;yfW_QEWhB=S`enk35NvzVaXwgmix8Ovy&QQdGC+h*~*4BfAT3l9)4!q8y?i}2Ym&Uq<`$=0K92uo^8u%xYLC)P5sV<|Y3NKYe>XyT2piV>Jf7X8k$xz#n<zI^8k^?>o!LVrfwpszRRccE;*%(S}{SG1rZm*eB)f$P~q}QqLOR=4r>zSE)WTk*DUxj>X(d7RVGyc@hz_>;K9iv1(Py8=Op|X%@NG=MIL6HVcH))34g^M|&!G1sV=T<w=iLNwatH@1AzK>W_3;2Wo5dxIs_*^TARmg0r6Y+Qk-B<~N|JjZS@1hoj!qL*J$h=!LeHsL}@cL_~9Y&d>CGJg%L_ve1$NABFa(o4r8W({>nEg7U!=olwQ0Ib(NK@5=J)xwUebt(FS!<4u!BERZLtW6H^zGet@R$i9Y7Dk$C>s39npY`m<TCw#p+o}ruaaPB2Dtu#{zUNtSY|b^O?yUQZeOn&0k?N(N~Fivulc|LGLfnedxrLGR6m!4m$0c8e>TkRvKfpsDFplxV$XXt5x1;+lIzzSk$V7n$^0K&!B?D-aN++j1nOVtPnhF?1KSDhh+)*fLfVOIL#YL|LoHC+2$16VA5aT=123M+<o^gFeCkbP)p8)RM)?<B1SFA6^~@@G2K6tn1>r+~ZZ$&_T4u#3-2nc?RJEY<*1JZ=i5QudeIO`80L)N@975IRvGb6}!9~SAu7@nK4)T%o0np&BIYH@xe^i)28|~NvJdMj96z^wj{_ub;3ZF7{3JOAUj5$66;GkUI|AhbZfx~Il17$+u8TGrapw7a-XvsGI1uwwyKr+UPIy%rZFYNS%o_uH^$^y@a#S>QjfqxzwF%;nEQs9Y|-W5Wqf0djYS4H`ky0U&`Rb+hNHli#{`X5>d{trXIK(v%8hJb%L^f6ol*Z+u(_96L#c}}T{B%{EuXtAv2L*a~?;-C}U72{UHn{wS=u<b?5dT7=NTKNrR-fduB<x5vSq}K%v70`;noYXZ<INbf<FM0)<wwl+1o3t85-TN^gHDsFz@HZE<V(x}8wyhq=pY`YlY`AVHNOq@dNwTpo#UC0;`2Vu*qw#>Imt2UpHn5(dkpek`e}FJ`APbOxaWlOFbFlu8&n`l_tqhtON$rWOCI0pF$XM3;(Eo}xo-6HhGx1OjKQz-cXKTcs*y(dEc?omqiBBgbm>5~$LXAOx0)HX74*diE0shD`v{0B`18%SNj~GV&MKB&pQCe#3Mt8em@P8}0j$h~Vlhn4=Q@9}tPzawezoL03>OWII2dZO7h#5Io(s^sE71?S>HXC91znNPH@_U^qIK(1qrRL`_zrLi7x{odVQ6t)U`+Y6zfXQfiz2e#KL}{h0=9@P|e5V*#4pu{frlwc)N|g9V9w_=)?|~miygFue=wP9D9$A@#ZW#IQoDCnonSbB|614wo?FJa&SWTh+eY433_)P15$gNS;XUcM$&71KFB~-o=G|ynOCYYoC;6XqCP(_86Kzuzh6G*j>tt9d<NZ_;^`g~Twzj$URp?@Z2N1pjVKpw%?QUoqNXVdt5G=feWJ<fHM34Yq@(v84L_S?bDb^!XP5nlym!Fe9q*#jcaFmJ&fvwa*q|DGvP#L>JFU_Cur|APNdD?X|pJ8@K4@c+$rWX{?Vz!v2#xP4rNxr1!WSbzy3pZm@SRtd$<28~zc*891QJ%Lp5h&G6kl$y~xtPe_cP<GozPhS$K{n+1XNroWPGzABWSXx#O)$C!%J7@SGQz1aDA@C2f7-AOU(0BJkn4Zu70}c2;D0JEIAz-_~8)hS|=`^ZDQ!&g0vfdZ<aYq5m^^W`E11<1Cjz8<sAma008ibFWf`~h!{1Rfr&vE!aYyoXk@ZOfv4rrULCJl*EpP7xd;9rA(IR6hB|3f*zu`jgLoBlK2%>AFJUW)SOCmtNJxiYSQ0Mw}L-m1Izq=cFCgjTMy9V<RC$)XjukaNqPCDnRVTP<6WWfMx+vD1NRsI|M*j&672&Rg%PnGN6%ctKV(S|)%v^iJxK3Z5SL2b5K#f?`nd^+D0Clx5noKGphjd$7q@3fRKsNKglJy?q2yt$I$`L@xNBI-hJn3;2V7+;`s7l6R@Sz~*luLST*~B|fgW&8$=Hwq<oFDg$l;g;sKBb<s5Ki6M5N;h*<P=X(6P4TTA*lR4|6=E_s)L}S3T?FIY~|38-_sJ|+qds@M}ta<j>3Kz-^+-QG+5CQ*yIzT(L;$NkWVEeRM8b|%xj;z$8_Ysm?4G%;q`48C1%pePF*W9E?*;*0;5G+c|$0!^+kzUCk+qkh!n??a(2p-<2%{w0C-!U6q0RK>HjvUViI-&`y8cO4U<0HZ!BoB=Qv4jkc@*hz-C{w4JHfyxtOA#Zpre~eK42Usg33Wlx1!_nR_y90(MatU9GR<W>wyd}gI|0xFS0?yqdrexYge(XC$bhuETJ`WvM!*4v7?xaWE@1Q~U31jv=)CDli=oOuwnnYCa?-EuG~6H-+ID0m*$_zZSugX<PQled{%2~OBEn8Xg2L8tfV}6nlyOdr_;g<0E8`&m{j*@w5gKV$aq?CVsY)>d{J}r)f4qNLb0I0P)zt`Je}T~{kFf0wl<}1~B>HB9qRGg*pg(EHL=AE`IIRbu|ED$l<p}VH9HjwrrY(1cXrDIqc!spAG_Zc-Z3EO)_8QqW=ubO?dqjcPE>J@Z0R{d)Qc_mlX|g?HC?fQtUzIh<oJooW{{#immIU}}f8K&>6pCz-nkI6$n!XDy!IrRNxMnyf_@BERm0%SrxY+&+WC5qzsx+m37s*%d@v&`$fIgT@`lMd0JsRXu%F+Hl!4KN!YYjB&uSS63Q?>;I8Tpa^dYdX_d1~XjnA|}A-S0+cEZy)GD<oXnw1~Ka|5x2?{mXa6=6|67OYR#5|1FpaMtNXm*mMW+53ho$`Oo*8bOHwg?QNu*8eCBg(P$ZMYx2<880r5NsG3F9N9vvVKMF3$9{9hR+pu!$$7*)78Ck#aj#+TyS9(Pk_-BYpjp@%J+kB@b?(Ydv@K3McLPbWi&_dM8yM$Uvvu7Qp$Jgs$FWHN_Y)*T+284mt9xcRpfCH!%fbi8Z)W3a{*sTA_$8Ko^x8|955|X5L&A9>QVZ{ZJzk$p<*Nth+vw=Jdo6?5UZV(EeErQdy#jA0iHjqj*V)}yiXs`jf9+lyV^=nlB)~Ws-7dCji9)MHzN855e2pljHq(0B8M?!en^r8N$M_1_0U-uutJm4Q*0^pTx8mfu!(%@wff9FVwjVoR=?~ZTWWZNbDAQRvZf9~ZS2V(r|Nq*n15bI}YjTQLAA_$Xy&I$gviWCdLAHlNIiN4nVv_ss-Hoy3|WWwJ>?FLaguKI#&H$_R2zOGE+t|Wx4v0_YU9lx18?D!G9+b!Ceh(vZkjkpw;0s0dkocljlBMY`5qE}O@F+w#h+ta<{M_YU6d?d-}Ei_qk-g^7fah0zxpw0!ulLC=KOzot=V-WnvgP)EIFbeR8t&i#afopQsH7|osy?mw}P{UZTKHFUdU!vhFyaHD_pq6rC(ezb)w~#ofSYWOG9a^~#vGWJ0{^I-iXkEA)!l&CLat_kKVcrA$kw(EJG&WQ5^88CnD#!v2YVYrfaVW7x!;jK<4i$uAx$N`ay&|X9MnyO9hgj-m*TFy36>Nm~@ITF;cOw0wTT895Ju-oLGvdGZeydv2Y0QIGp!SX)9-cnw8dD8Lfi+iJl@ke}8UqnQnSe0iki7rq`S^n&TYsljn09DUrHy`&WKz4K(1wWd-~7ife*X7={?V7ed-(Kokv3TM>=v^2^`~Y6svh_Q-j~BHtw42r2&fnR3~+$|ga2O+va|u8txCgh3%-w=k^4&&7ZukgTkhu}fV??jgGMJREg;hBFxwrB`ggk%g#Q<O;2)Hb$x9=7Vdjs!u`@Ms%!=P*IYwGni5vs}PGnj4AIkArBVZT3z#r-b`~#H%z}3|Kc_X+_E&Tv;>$HlzL)v~<j9LW;oO!1m1ONN(T?7B4WFAl`B?ozwT^>~B@c%j60zk{PNC#O56j8tEqLt#JH@bFhCg!?=0%iE{#b43Zr!Rm1?eG57?9Ejuc1b^y;)iY5F0TCR1v`EOL;xa<t-rtoJ7T1lTN{@g3n3<Jrl<{DQva7<{pp84|LxCy^N+8-^*!1sq4g#xqHezPqL(|9qBQWVL|zOsr))J7)fTvjW|DR4dmt}Av(udaVRzu)iLXIh?lQNhmI6b2+3-)<xZ{x=Lkz+qC#*>Y|KFFQVq(1>TiF-Gd+p#}+XH2F*zzB?kt|{dQevkYJ5rOoP4A@^JJXUNSd<LIiW~J;!f}h3C-0n5>wx^3j?1XgPHNtN8y1|rwo+3o;E+8rF{=hwuYGe!>+cj4Gn8PogFZT~cnIyhb5Ni~u^Ej;1&r+ak_al&%ew-1Kb$sWdZ!M3@}0l?0{H)ghFyQh2e%ZhchYa2$>C|$eJlid6%4`zT;cT_eRlW>^*^f~JHIi=t@MSwsQ0!0LbK;54_^ZRpZxL<I|rAtHZWTCVa>a8?HkYSET69?*iEGJ6ru^?@Y%FTSzdup#^C?>7kK={&Vv67-aFmY#(pO>t9gJwz(15?)3THLmTYK&79~qGhOy5!siFRz*4(Wy^`DQs{v$cLD<!tOS*wvT8hN=^6sx6XIWN`=daGo&3-eBDTo3QdscG3^0)OX6aDFg3h@H+KfPkTGzX9CC|Ed4nCS}f=rEXXR#oDyuNB-?5RuD1+n#7AkBh6{>*agAABgBz^hxv^$Z3PPTigc_2oqtmC`|n;w`7rLJ+oHaI{OBiN{_e-W`2DlbzKdL74>vnqeQvAJp9kI0nHuH&Ne}|EXJq{*4W2;()=*$F$EbM+rrMHp)fiH%!Jdydk5#rqLD2@idU96xtzLcSu@wjZ!2iMjsIX{HeJ=y?|H&{5`2<}GM}67Pyc!qyp(xOwY3I#$Y~@gd&yeyVN#CSd6sA9^@`5xXbFk`QkLmv%TK~FJjjn7WBuh!5S<B`sg=)Lh=oafzv8H6pLa`<ls$#Cx&g3igYOPz&*rkw>bEjOlMkU(DIAgoFl;l0iG9@>iWKs{zYC+`RCCwfO2NiNW3X{C+-iP1d`m;xUun0A!OSH+cPm+~N02pOKn}Zx<QbEp5+PxBtIqu-iyHZS6XfLNVSdQigT7SvcN38x_SM?($aV!N-!NzKWPp6RnS-rm1Bn3z#&~=}gzCSGcY-_+p?ALwHv8dUCI+8_UvlWJlSiAmBC`?$8_Sc93_&j3a#emLvcr~Idf5GOCz(0_tFc3^Y{NueNB-XYX-mMm!>8-JeN2Y(~Y@<C$X1h(<6Zw~xz=Y^Q8}-*}Iu<Ne8i{l{U+y$IMzd?fA4ba~+@@P6i@giUm^4HyTWTk>HN34{?Ub^q*!s;;l~xru+wloR4y`k~!2i7eOru#fKk_fQMbE7BB{0Yv$4Bo=$yM;b#r%9)_Do5W1kJ1iiG%YG%`~F;EkLf&f|`|cMOLm1EB*^DIZ|2@?F6^G+DK*lG;1xD?JgPa>V+dQ^1uLBq)(utiLsNR`&UsxaQ??liQVqiVMLSf%;MXH6myDj5Vet1FXGMcpY@w>y&9DuxgmIPgXV<(0o6bPJvL&y)SrxT|9@)H9&p43`M={vC%(#NK53yAJkMJ|B)!<UFU=n!*_B<?#OMT0l*mFZ3iU>=*h%H;O~Dw=_76{=Z5=+`KYMoe__LFTuQm@J9A3P5^zu8$4?ekg^lJC;0X{NfAzf_M>MgCB-mLkzn|>p`A|}^|c?a~*q8aA?4{m{PZ+F6AawyU%?Pu|?Tzw1v4=n^yx}c*-Xqg^AQj=@F9F<@w%4kmq-jLZC6y4iRWOLeoF|7K})wo?xwY#RQ4I84NeO)x+fuc_qM&m?|opgf_)Wj1j^N?DU$?(cGWEmR1YWOE**QmH*2^ERz=m8g;G~c2OMB2PR9JI33eQJiBx8Hr<%R*Ih%>({t2XRn9f%C`3^-tK8%O`^@l?GCXwh3s7ocoql3DRss2SSU=ZQg>Q|K17@3J&PcL2+YJq2qCo4ac2or`gKYglx4v-#ytoeX@J<1UT~>OmKAh5+*n}e~t$*2kdfq{`~aOr`tyl1<^?4n}t$CZB}Q^_@Wh3Gmd_C10@ywpH9&!QNwv!c7gwqY9S^ehfrayUVB^1I*_#oWe;oh(3mK)FcJ#9y_a*)b`?6rh87FxT&y}+$Q@q!uwU{%G?Ke=T2TpqL3`aX<}@;x?DRGHM2(%ZC9pFRKa?~B_dW#v0DoMf8JkJj+0*4N_1VUJorV5_Hmr9|75TW6+-?TV%sTLY(a$4^)ABkvXPoDI&G>3BM92e;_MJVqQ=g9Wz#nfrks`pK&;QW*S~WWE=2T13ERaY?K=e?7D)G%Wt;wEg*<mYJsy6b~jy2rcJ$L||_fDT~A3Zw0d<BOG=D5KMcoBf}r*CX={`j-QvloNuezm3L%k5@9J*xSKW#nHk&0IC9w~Pb|RH1*6K=sTTirGUX?y7(7`a8t`CGV^mq-I4C>Dz})-79+d`7<D&C2dP2{^5dZS`UTqf7mN|p7t__QdAZtLAINSg0J@`BLzq(UCsW99y{m+!4(g*#2KysCIa`a@Rl!Me;ic(Lz{L?yxAy<*b$VzYEOEmvDJwq9zm5537=1ERC)C>$AbS`^C~~h0Dk_gms-@Iuc$5m#E4Tz+Dzh|4~$f5<Az!CZ#VdM8#;o9R{TpycJ3M5_i-S_HlfK2Yj(Ss&X&@p4j6vt_%R>_$bcF*sB7R1<Y5K;2oGQsya5j`pM4t-_?tO9;r+#ilFrv!rEI_K9+d%?e^7L>lLY7t4eG5m{N32c6F4EAK@?iK`b{NC8%yEpFwMLkSde6OTX{Dh);$oDn{|5UsOshUS5L2}T^~&wG+RX>EY#atPcx@{Lo4v79p9oR%Dn>x?n;Z}Ab*-j*OSq;n|(U)&CmM}RwdB0N3t>E{7<=ixY=b}mE~4>M%E8P$oW^UU&t}uUVd}z6>I_h`P526|4`3OjlUY^5DrMtd>cY3a8F|M4|E=d7~Q1(FKh}?PEb#{=tOC-)$-f5NTpaR*CcDS4OBU{2aH(GpL`CI!DC>~pW>&m0$#yAUg7t63jBF2;QdX(Di#~9T!=ia<O2Udw+{;L*Z9}{ARjxkzG#F%DQnl?0-w*>5fG3%!=ejpgAz$it#7u7pthTlIrUE2A_9Ke4li0!@9np(yo>gJO3_)jtXOo42tOWyw=QLUD9HUoyZ+41o^~U^|CEj(OJuxvd)YNOBtihP*=ocEcBlxH=bNJdXnjo^S<Nif+N@jay7R$9mAsvIm~sDdRHCIuk~(R~81N7BFZkzkNFzCncXIxbGp?<=7qPbAje>}d<TzYwzl(c1dhSq)OdEktqZ-dtyXpuY{^0pv!i_=o02Abo8(f<EHcWsAJSZ-nehW9A6!0T%G8h7X0k4mj$C-S)P%2xc0PS9^Q#k<sf&Qf4W{rBABX+zSDk;ZD@7V=h4DGE0@&l^T=+s9wy}o4qheb6oD<dL&DCqR`Djh^t_Qlt)8(9ZP82B%QxNZ&&wu7(pdJdmBT++r<y?H8zFO@huu8OiS3O6Hhe^-Fe_3Vowvz^uZOOY+|^3BNn)E7}74jV}}sTeV`YberR^l5WF=N5kK9-DJcTq<G2;5j=9itA76|Cltr5BwoQ4umkk-)#6d>y!d|fF1r{a`Cwrr4mmUYsH!XPv)=#Ucks{hx0t#p1U_*!2|ph%!3zsnDF1iWBdsAIs#K&K9}TvzAm+knH|(z4O;M8HX|hXb89n3BWnB}$}8aSx$~ix-rz?qu>m1Jsr}r#oLt>x=aTKTqLU(xW1&D`{Rgj>TJzs|cU+^{$O9p;Cq*q|&{6xEJ>@c<9Zb;!{<b2VOO$-i*nH+WG@%>*zfLD`)}RC3QlkjfY7Z7~`lxt-YQnSzvvv~7ghs+D-nAQVKQS|49)9K+;N{8pTnc<L%pDT5(RP(jNBL)V@|bpIMxZUT?vGG^f&antb2@I0#Q$bHawx^O#K<`BK2*}hV!2T5jOPazk3Q#|!!bu7fJr#9zXAMBEbtiNPdR1bSMWC6`1>JKp<pw)%Cwb&7t!ir(Zl=yTkViZyFZ+Sd6kaVwCOl9NS*af#{aZrU-qaO8W2KlLZ={BP#w@|a_o!_kC9mq-1%V9i5v^Ty><ZQydgH*ip_hWd_Y<@N3eyV=|^q<13Drv2orGrU)F<c{@gRGc?_Xx^cR9;wFL9){S>VEEUW!8GM58l3BnBi|H-iQhW}v&+~X;V-^V5me?Cy7du<>1AFu4x9H<l!TshBeCFefsMo+ZVo)|%y#^xVr_ZehQKj)l^xk|m$5{=V`uSE{eq1^Kk5qJO-;2x~PGcwP%+~?nf1D@hVyyuNl!VOfA$=8imdD)JQitb^-v8dy!q970@d4I&l+fXL2U3+WD4yZ&v+NNPe-(eT!n+N_+r}5N-TkR-{I6Lo}HG*u2(P!tKz<=5do`~VyR$yO<&}fP^;p~kYwSY`IeaJNIQ#r!@ANms^;JE%SR59=$7T3W5Hnit(Q_`qw#JACDY?pes-5Js>J#|7rdh0jed8EH?_^^{_;wXN}5Na6p?|~3}VkT+Uy`O>qlm4g8LE)_HBPHwJVGRf1kNnFI8pVI_=N<iuyPiv-bm~ubi9nbMxUlDZ!hwC`+i%#Oa}MWxo{>R2{0;bB{D{A8|M*e1*eaJR!&+p?_UNJDWd{#Z^9O<-`BzP>IB&h*E54rngU+Pk5IXkC-HqSJuUOd)m<g{#^TYq;=*OtVMipQ9-qk_beWAqp32$b*ESY0|?hWk*B^6}paAU<dRg;g+^cl^kMdAOEHENP0|Mqh$phR1dJL<66rQ@ggNmG=6VS;uW)Yqrs%+Rpx*|_;G@Q1_01dr*E+YAH`9-!KKq|>19L#ls6-<p=7|H1#je_3-w|A=h<WRJYgyVay|Su?Y`CqyB|t+K0Fs1$1QYuZ15ok`#LJf|AYGj9|Qf6PtuMwjBAnE&!69`iqfzi@i_qS90{#ah1>8{{41Y5@Mf1tp9Ew%`Q+(D4pM&&TioMZW|p2(Wz+{&Cr}L+3M7{++Y61KK!QL-M629vd$5!~bJzH+m)411$-f-D`ULLfIHDIe~KlqxWXCl~^@T^(@dhXA<<)xSVv}wo)rwEjoe^N#C@`sx>$I)3(%mQ~y%nbn2sm1I_^c8P|OGuYU8fLF7XVF8qWgcADj5BSr_&$dM;jlJh^;pKRzc%=!;&kUd=gqY$R;idFA!H#RD``mJ~}Rj#)U?!Xt%zm0p|XW)qyU;=G0KVIa(;tg-2121ys=V)`&AZxsdAlxK#nyUz%VtQ0`^+6p-#8BNrl$FD@wu}6G|H?Nw{<IIY9ftngYJl@YV(cEAq(=(}w24?xuMJ8RCVN5z>BD*bE#Ob{khDk_UkC-m0+Lfcn#DJ#NOaOj|3I&RrVs*f{-<^}vUc4j5k>vyQOP5SI&JH-#vQ)PjGYqG7R{m38RXZuI^jvljcO78f7Xp~VfmDG_(}QOG=K8EN1HDm8;RYP_p@;U5kWuIlMrTE_Z>Cof&SbTpphaw?EoGAT=CEuvsJHAOBBmOrJ;i7skUO>2A*&^x4aRe9BQOgyv`Bk9SNSVAHDp}8|BFvjE4Zs(KROdYPVI$_Hxc8$frh=@Oxs64iiAN)eMg-{@}_D6S=kI8K5wc5|gSARWNd~l%UBRI?8}m1XhlA4H&7_?N)G5@`UbPv5U@wmj6_N1PyIVB~db4?A$Zmp0RPkewPM#2J;T&N`@D|z(2ZvV@d~x2Wb~rBSa@k(FugZm*4)6KmNt<|LX64rdTuD&s!@%hV6*aVcvmK-Er$Z=ueWJ40c`u;Qq4-08fK|F4;kR(Eq^ysPp>tA=JO!v|~|qf&Y>C5D~QFujCrjo;a^iNS12SaJtW#Wb^3Z8?WYq=Y(a1<^CmJ1h#L)4_@S2h!Z|H1m3{;=S>BN`^|&PWUgM$q(<cc@ZWAj$+!pk4I{G#8L%s&4D>i|zSl2%sTRnsgWHjRfj^K}((C(Df=(f8hPRr*AzQ=&CqpCki|+XPP1M)tGMn~ndiJ!MC|hc8@$9qj{@qW0^X>2cl;+0up*fgs%f$;?H%TJ-z8DmO_pc6^0_o98v={hyl)-qh`}4p5^Os-!6K?nj(5|-Ffd9`M0Wc@jvghs<)W2N$@Un{*S*+9(Gychl^ylNR^Dp!d@aO08mI8Od|DYYzdYer@otRyuJ?WeEz_9F;D&>4d?2WcLjUPSygy&YyGe8d};Qq`}<#Gr(!yL1nGhP(H3OwQR_aG4PTilMUU-2kgYS)W}Nh3C+t_!WLY|#NS@Bt`rT1oMKd}YA;JTwPF^Z!niZ150`>CXW>0(Y}cv$%bBDDIM#&&a=^<#UCq&V9kZqf{i-?$7qW`1PND@elv}lVAQ}@Awg&GG~wXwDP5z;QgORMk?;O)yu5$^MBy~UD@i$2${(bfBsv(?2FGXsJ))tp`Cz5$EXJ7>|VS2){}mYANbFYUE-(t!3xiMsRMS(7X8#te>Td|=nK-l8Z8Gu?#9=~<&B*twVnC!IY03R>bF%X<jR6-&VU#Rm<KO8b@Q?p@N#X#nIAVi<yn{;f<NU#2rr^K=62+9!8=9M?bDiImUB5h>w;rLy3_oRn6NVI$fq>bR`x;v^ow48_$>|PGH-{ajLZh#EKmJ6ehy)Q<})WnCmb^Cx!o^&j>W)ko0=_qdetz8syzpXeE*BDzW3u_ADliGwSlPGo8A18NEPb=?f*?@Ja<QQh$ZbhJW{i;nWzq1qK@nT{BM4Y&mvnhy+6}C^*(J?bK3<XK=-W=9$9HV@I%dqVV<9LfN(&;3jy%N&a#Ru@uHVHmBKXZrN#1|j|SzyRtxzn!1rp+$q79Na$?c&wF~i5tqc5tBqh+x7hF&BEWn)~kUszXdpsOCrErkB3GfD<FG%e${m;`kPs(^;jdu#QZo67CGL%LqOktwzMJ~4TE@ahFE#SX@&C1c?!(fAbF~$c@kgrkXvSV`T{5`f|%{3}|_3ZkXRl(7<E2FCaQj2Xh>3+|wYsLuFjSKtB?|p%brx{T?CwT(X98u?oz77D&B)odfO0UBI?F{s1SXSx$z*bjRjLDlhBE=dTLcK>v^ZC{Eebgqa@c&+x<Imd*{4`M*0upGS;g8F>R3onjnPV}?_G1Rq&TDqTyG`3LU+-09XJrI-gb42Yt#qM`;>+eRf`2&jJbQB4gKYcRU;pTrzx@{w<9C1bE7*eTQkaRSX5KR5fOE__5pn&a^%te8Ae6H-?p_Vh*JKpv{PTXnDJNE-bBvs0<K{cPf`^^RO=lN?6L63EODFvq<o=Jm0RIR6Ms|H(@jwX0)~=#zd!Wac4eyg)W>YDdy%|4cl+VpV&$PN`SL^Mn<uf&o{CKK@w<A#q*X$bdFKxjq`&6y3_m)W0nmy;m7m}~2^~Gwz%EAFWR$&7dfA{_W@W{&W;)}*hq!8cm^2w<1#7b;coqTcg)wuA~h~cV;ovc*O^O05X9@CbP2p@i+vz}VP1HS&=NtUZ(Q?R&t+&z2Bi(k$vc#J6i)4%?&fBaAX{SW{0zu^9#{>%UVFaQ33{@`c-z>~t8YL_=ix!~dE;IV@nV!2dltF<gBm*&|j9?mesqNiV?sfKYa2x-UrpRBfh-30>k!~YQxkm$P|3ISlg*G*}ewcR$V26xVPXHfB-DUq#q;7o~5y9L9ZLp}0wTwqAYgHsheoVMuvPwLytKrfzh-2wlw{nu{f6hjtUw0*$TtQkL~j?U-QhPu=p(TJ4CE;<l;j+^gZ8cE*phuZ^o_H7GAs>ST&Av^k>?fgxDI?B-=gti}6NIP%Y1+ZLfs~+G7RY6zpbRx?do#i_yt=FoJY_Yj{cyajPb)Mze0)K%2=YRVjzyIg|#!Z07zy0&S|KorD-~Rc3{y%>G`+wyb;f?<1T*QSFe@a1g{;bkei{<9H8JjaE2aNsf8u$lLcVqV!Y|8`iA60_<J2DpR%sl{({ELDYZ^MfqB~}-E;r}SycG@8`<48De3@iQzY{K@55g#ipsD0kReBDXY==e=h(he2ckpX5n*9f14^R^bhOXr_7=xkwKY<CnW{~n*?;$w%j=~xhv>+RfHuS9(+$BlO%7}WNs?G=L@ieElWiU*&L3%d;u9YD&mGx&!N`ldxU>OYTbkzHz1(H9C_S~)svrNyS;n&ElFBb0LKT-}=N9$vgWxrBOoUC+X|;q$-yr~eAHfjMrl0{kC0*y7*+$N&4+-~W;;CEoerS_qHf`Cwq&5DVk^e!kqPmx|lnq|HwL-=?$9{JiaB<=qE#YJvOi2mhf*=RbJ3wxo5&vKy6`op<p=>FFC}XkW0amvzwKIuvZt8(Fyu{|D33kg6IRse<00^OI8ekr8Z3w=c>1sg?r&oJ%2^g;pZLdsiSSp+9khxwUrP94y$h|LFBE(%J75+aB~wxYQv0AJ?#P{ar*E&<6P23Uu5eE5}}q=!m@Mg96J7iN|_$x9(!c6vq;4*NiNbr*{|HyA{|MBYWLAwOJaz{cd8}@-Kv3p-@AKw0rz?pDp$B6acCR^8e|-{$KnC=LhoK`C$mK5Yhop%DCtK3Qj&eh+qp?u+~yR{v)A0ExUSU+F?Q9GlZdk%pB=VBkOYAejoUQYT)X7LKF|U{|`#EL6x7{gpzGQ^|G&Da^ts#C0~5~1{e&O?6m#Q1_fIcyYw{#w1CKuIhE;~2!^_5LYyDaxmYpyKlmrM@zJR0<oFMBtCm=ojG=1LsibCqLC4+b%mk|0uLO}LHRRut$9w0>i%}8TmQxU{0M3CGh>naHoovkfA0~J;%+k?AV(8Opx#YjAXI#5t2>7G;J=4=PdRp`C(QdoQutfW9>*Yc^U(*L$2ba|6=dSy+-~1ym#|=<}b~yh7e?$ZxzzTQ+cX+NgSqtK`H{A(5?M-&$=}IP79oJ*asvE^DZDXu>`jphz#)=}1hW3g+l$OIX=^U<n=nF4s!wd009gxDU)}$spvWAkpKcQG~!~gpw&q2pOuemSGtgWeCcBm;|0;c1X*?QKX*FR|c_B+9Inf9K8e<Ewwd)ak}f7C>?vTG!jRdd>rExu|-!zb)yRK*(T<q(a^WLHr!(fQBj>*gE&2t1#@Q%R-+{T}IbvM%3TOzD8OK+@Km3oVh{xF#nyc4==NbAEx2wP7b8x@I*$k_(Cgy&TRJ>kvXm7th}$Ur0Eh4bO+S;~s$j>wo*d@t9`>nBb?s`Xld)a^}Z9(k`NaY=Iy;ds?Z9xvH$xvb*gleb*HmwIyLsvps~Wk#&p<4*0PD{&nbo>ILN-Q?}cet@`<)e<l?_-ptqE?VJOQB!+J<>h!$;3CDG-;5^r2JM<kuG0lL}_W6-z2!VFjwvdjs-bm?Qn#rA}7tD-06#f}ozd0$<w+qqv|E*B3nG|SheI$QvK7Q_#Yz&N64sZc~NU!@J{!ix`ecKMer!)WM@EiVT4F}p~#@EGO_S3+hru5ZV&i#>=asvNtI^iU^sL`IsWs}-*^9CDz&)naal8sCxRgr3K<>>3|2{(qTbJ~By|3DrrgnQhce)_j>Rtk6t_NGk3Q&AhoQ>9w9Ic|hW@Y6RUIoO^@Qke7=Y*iope~?9X^Ef_wcTn>4QBVFIVGAmRQ6qc!H&3yz%khH$7p;gCyUQEGk(Cd}^#E$j10j0et8^7xP;EZF*6v!=NtSKRp3K$u12eg-IRP5*hZQ1gH)!sNwZRc+X31-)CMq?4+!-4mns$-O@#|t6*J<VGT!M`o@0_sB7kuT5x}g0$|NgJfrp4`=iytm`p@g4XiAQE?tKm6SqIu7)UJ=EkcefpSbEZ1#Uz+}E)43Ta9=995aXnPX7s@q3GA3NW;~r8U<b&J4{rCR|;PXU`r?`g%<z)g-zI-m?$*aHNjZl5CiL_hF<=Ywmu(;9Btj-%DwwXP++lek|?t;Esgx6m~cK!gWGx$G!$z3zJ-HEY*{~++kE3gZa0^$NeG^+UZ)an?dQSn0mOzOci8CuS>V|6rp$d+!0{G@AkPCht%Fl;7}BX(Q9gO+Dspr&!!{jr(64+KWE0ogl*C+LRC&RzWaJ3i<bMpYjfnl-Na)YLu5-Sum4^ZJ**@I?yI<e@=>K-7Yp7EkEhkNmNK{2qR0#ZmumH@(dNZ})+J)4NsoO^EIN{D@21H%-Tn(EcN;h>;PrLai<&i|vj&Jfr0;;&4Fv)t~+gPrf`I{N@k;`PE<jfOjD{`E$X~8$m?-)4fcoQ)>uDBM&#Ta@4Nj=P!Zb*?5nWf29<dhg4Z7zIyE~<X`^1c+_Vrx_SN`R|EVT!S?9;=|T*D+66;r4Q1A1>(@{VT<SD`GS+25F$CrHb}%|Vj=nIcr%2YU9i@HZLhxBHjr!|M3a34H;rTQHUh(vDYak+3Y>HnW_s8pBSsQeep^Erv$ALfm-+lXoGbKi{Q;F~v1n}qU@2^IA)YqTS%BOPlA*+9(KWWFSmMC~{L12$d8w>VbWBjZtzW))J^Zj@D$S5`uAafy`$`*6QMy;vt9z8}nI6QxLeEIU(XW#w)7hnDD4}baMTYtw(W8T~0oDbx=Ee_9~!HW`^YBpb!3(-;4KcPWo-*z*!Y=znRGc?;qn|T`{wqML~BqatVpZnJP20N*ehJUKm2!f5c{s;f#DX+h1A)p>YC;`1m%^zL6(l2|c|IiMahSk;jg4X8%zV0Cy<H2AAl0WKl{E7eJx>?`7L5_X-CTlB!ipOdT^u<pS`~RBy?&mnO>&joY)?US#;V?|#kO<ukbVBDG&^dqk>zt7T0T3XVhQr}Vqg}aHvdgkY(n$8mmUeCJ+JEGp^B%}`6$%9g0NwB1@7{CMIWmLLxzIXN^xi}%cG-pT2>j3Bd(qjFPl4dV<wC&|JqU>PQVhJkv}3RP31nWtx=*Y`!g*UyI+s=Ve$6lOr!2mS)q}_|=iIORcIsOc0uy9n%X*}c%g6HVbgpI$cF&%Ebq1II<O^x%@7j^F9R034fT%IuIc>Bo;Mh{Bs+LmIa%h}e=K>MXJLf+|!ISg?L7Xr=3{o3Cv9?EP#n8q_Kkf@6ERIE0d=l`F^BY|;{3!{C@%I*2W`cIwG1=xcSHg9#m*2RyV#`L<>QQk(We=q%XV|DpqYVb8x+rd(3n54#^OH6!mf^L#V~Y5AhS~KAt<gEE#VvavgRj&9QP{yB!4WCdvYuMSqX+;0YLt_cR}zK3^FPRcA9Vts_mUI?68;DFPsR^54Es0JuHz09Udj#%t}1RkiTPXBd+C3?h%x|jKu`<^tyrg+&K6tQ?RvV<(t69?!wWg;CT$+)|Lpb8-!%dTv!hZ?%M}{i<xVo5GE32Uer>N77-m++qND(z3;QRZRhCThz@JB*xElGamm`vgkw1L@uX=(hca(EU|HCPilGjQ(WKn`aL6BI&|08h&7KQ(bJMSX?UK!DuQZ$5whnzo@AFThhtsS#^+@eP3A$hSP`&G{~i}SbL#ER7a;uTO~%4_H*Zmm1qX)0oTg&Q1W#hfW^eNgnmS8sm&{u3)MGh8|R0Q@5X=TB$bdzH;EhUpjm4DA1>lk7!@eDYUjJi2xZ{%5!D-7T~8cr0i|Nf%l6;LN#(Q1>A;EGpc5!N*A_xKr9_$JV!_Tjfl;SgPkMO1ZA)D{NAmgB{hL8G|L9d_x<S8s>J*NN+dtg<8GVP%D{~>+W7NBD4iVQ{+}Ts#_w-<zEuLZ%Y1+!*;BfaTv)p;GbzZ0BAib!XA(i1;zXc)kffdaQ?fLJ#x$X8-n1Z<m;w6Ej--bh&t{d7lTh8YK@jTX?A*wHI~I6PBOrljsBjR*)2QIHL{Qau^iOAu*}5fC;jxAoWC0997^orZryLR>sD`S+K9rO<Lylkk-xB%VNbfXjGb9ozx&?vZXBr=LI93k7C+(5o*Ln&1}Cq+7;xd`g%$njH2b2LqT-Jp1^#IU9~_Y}DIhh4rNjvbq3Z$3yuB;dV5L+F?Z56rNGu0FJ8g%S&1A1#Eo~Q)scm?qc%~9bY$vxHiCisLY-aPdY^KmE<|fV5vJtRz?%3L$xj4yPIO+;K_Qr^kMyzK7#<0T<_fAp2kgR|1lZYVX`Sb%;C%E}ejau1ZhyStD?6$K6N`AJ0Jb$V%Y&+r2(w_VC%I3L|QB)#Etvkn)sM`}+{Ann?u4x@KJbP90BA$|kJ}fEV0uOI-n~7~W_#fA}=pN-(N6id{fy}vTk6yn1AAkGJAK8dGy@nGrnw3Q>zVXQi*Jk8ZpA14gdG%%x@rwceCJq1ddX#zIOMl*t1Ao5kr@5kTB~q??-K-n<bGJgS16hBTbn8<0<fIe6FcOozW4FS^_EQe%dK!_{a`3@n-G9{BI-|~o`&3KKnrX9=(X07Ur#@)p$Bo3S89CHq<Ko7JkzN$sgMu&N{AjmICEwXL%g7VBixLjg&$62kbCjNh96=?okzC*7R;lm7dw<PqYH}_Jp%!36`X8P1KS5c4m~oWXjreP)kd$$=EV=m!;`@<Z)6CIw|NOV#{RJuc^H)EUawl*jJALiSitUt0;dm&B98Vg)FGl&4`~FN&Zo&l-<>uDsrH!3>$TV%eyJ(rC@BZ{3fB)M*A;Em}^)J~<?igl1`tZZ=bA7-FiQ)6SXr&PaeK|_A{@D(|{sB0j>fx7m<WdWhPhN|}9Up4(b;RF2q4kDimvnzp?pf;o$h?dslbq$F{%mRMem%1KM2}vOKOwkR_u)}G*VsSWEv}!cfun}^wBf(jVi#(B7s0*d->G|G|B=<(OHo_cDQ^jG&n+{xb|BD;l##{pGPZ8BjSl~Rrp6c5kmJq|0hV?f90{1@r3w`%<+Rv}97?444zMC8Sm^(O+mQ?V@4s&qd_7Iktntr(@ePg(=Z}w$F>ZA1wql)jO9!>h;~J~eWIpL<b_$N?-Bi^1(J1Qx{vTwh3_i%LPPlR4Rjb8%(`=iguYdk)$@O>j><uf@#<*WEJ3sxQB%G1{|MD#sg-7~olD)PQUoVQ6dKCWWB`GM$_;gTnM^`@p{=oqrw?cCH7nn!D9={a2l1;H;W>vBZkS9=$He+k`$lAHkV&?3q5L`ZJP?C%+mr4ZB#f28d!}8cnEz6!Wl2~rEBM)Op?em-@Ic!8=w^kAmi2Ukf!8wVOJQVw?_`--kME(W;1Ca0j<o!<MGZ;1!+XdNRJUE}ddJtjppcR!xIWZB9Ct_vH<znxs;0b*8zLF0#+a{ns4(gY`{_dN9{MWC4@moodWg6WpD<L*Fx6aj|RL3}~c^<X4lI~B3S%=hL9%LQe)cUMIwW&clVUOk=Yor?Eizi>4U4AaxF)g*Hsg~#CAH5tEuJw={f#5c`ScJURgU@aDpr2c@<EHOX!~N8Vd@)GjQ~^iR8+Xl=3+I1W=Q&Hd%N-!_3Sc%rPB@qA9c9<3(<ijNkJ{mO%+ZRh2^L367@sN;B-eQHyG7R-mr{MWg-1>QL1hC`{;0#f4*=;#cqQ)qcnriy&Nr^BkmQ`pyk2?cxR+BUwxI4d?`Q}(THESnH(d9AG{mWjnKvpkmi<C-Ct@bo5h-N-hrDDZij@zj(dmNk3Ohcm7Am@pgm(%6cJ%1!`PHlL<iN5gZEHF+n@_EzBrFo5EdcF_i%#%mFP(JXXAiE-5`@qk@lChk7`?rMr_<_a*1`}gFp__!O~pD>wWfiM^%t;wjU-o;nB<RQ6%O|QrI<f_GtR+XTq;{HITR5)Yz6Q*0FVHG9yDRtA&EcbvCBfx9`~x~d?eKg_fM7Zxt>%Ku2y7~bjpHi=E_b#7UDZn0!BV5QqJJC6Pj0iz;!tPPJBK1;P#@tH7$C?xUzeY+niOlfNF56Gr=|kM<f`QB5)u$!`+G>_-Fmj4~8T{^sy~SQgk0q8(0+QKc^7eCIBZjUouX1WN^O)qz2Ah$fauCa?^U3bD6!FW)2aEHET312d~Y9BrL)!my@>_LINq`xZ6*y;_yWa#&0Lrkd+)Zw}u6$S<ScAfo@ITEg}u42Z-r)rEi$M>t5!C9hLn@JWaR-jw4#McAP)_KMelMQ3h}nZtBt&`@i0g`vQM11lKX1GMFnKI>cN!AN+PWB?^5~oq;^Vdu8VSjqs|PaGnYMM6%7O(JMVB`B(8?BvN`JbdmNcWkLl&#4<JMOmBWR$dE;_Ct8Oyvhd+@g<?^bWd{U4`j$o*r;YrV^`C+l_<zRr7E&Ebb~su85%Uirie=}V>{OEffyyTI8`~bWUSoMc6^wjh=1`2ine|TB>NN3YarlQ-lIoK@pIjx0^LF6#ekQT`>4emOGX7FZatYh0`$qW<J?pMF+Z}x@_sFVElbWIJuHBv3gV~{7dP-v3_-iC${S1s>&i_1C{K&jm{5N92|F{CcBq|fN1DQ=EiGU*Rb2SF=Nud@F_>m5mRnR&af#{U-jz<cU#A7kbT?u?v4?dvJX_6EgcZ9=#V#G=Q(+&zz<KUHCYBS;_fj8p_oodn*TDd(YV~=xLqRu${&rs;LllGtEwOp^0_!BU`9sUgXXQvU7`7e%llyi#tPi|o#{sMn;^0pSlcb#;i_?Djdf$%?S+GFW`eK6OBBq-GtIl4Shy7O*td}LP_WC#pP+OB7IN}l{-W%JsIA^#c)|4#_|cIcOfP~7ZhHfL5-DCyiR(Xg7T4HaWzb*DYcy6&c*_7gA7^d;h~9Kp3B07X*zhtdON1WMuxV42ruG~u|TCt!Fk_#eS1;}=BVF614f8~)FLlt4Pg1u3C}n&&{+Km7kAp{s}wd?Vfk-pfJ7eIaB5@LWi-gG-YtX%qr0xz)HMym|+?aY@dfFrj-jh=ausBx6i!9gl#_f0-I&oWMVOR5IH7?8pDrN;xeOoA@REpX4`ot6cKpM36|wSpUyCyIHQSjq+}zSvRavwbQlx^LOfsVs3ffHMOV1!eMO_HUsC6r-0-|X8f^;Svddj`rUEfd8Q}u8CaJ%95|#Im{q*XqI*z_89h>I$yyL4cez$DZX*_(!#%71RP#MEQ)dbnE;xv2lI{5sRUXo^FNyQNQV=(zPc81B+8K{v(u3n=l))oF6^3?LCIVz{7Sc;F`$vLA3tqA0|FjW$2%AArAahiUv`aVSZwLW`lvS>i!)uX$ro-`aJ4^nt!)BO*Qzh<A1OId)_kn7dz2-KgVM{CoYuDnOKVkjn<M$8+;NGX(p8xFs2YHf@F$4?#F|iBp0rDSIqLwx6n3K9X=y1tp^zQtdYHy+xo_A?Wlqx8?5Cy1@Nx>$LfIhdAQh#K>!TA%Rtj&=OIE3N$=6=Q7%{i@3T@&kgQs!F<On3BAt=;R}1H{MYz0{Rtq3NeC75|kAU*`k9Wi5ygMT!$yRH;iQ9Cv$JE_$4h(PCq->XG(Ovu8~7NJds7(uO$LP6!WXGrHCct(*(;87haW(Rcb6aHpin61gNP;7FV120C3-yjI5TyZ`<U(<T3Wn;-}0ZzNU`Js+uY7(Wb~g#}T6CIu@DzUYRN0sevgbFs9-o03&%GCvnc*)4}sxc@@QjLlvtI51Qy{dMPX^@^An7c6ZH)g0-a&Z(AoW`&PMs5&7XX!J}BKg0hYRo#fcuzx8&#r?Yyb&jUO4#l*IZ&chERU;kMHUy`lP(PU{*0^O1I_6Y0CswQWqMtl&cwycWf4=O-kYB@HOKG-OVg(+qhP?*Y9W90^=E3>z3z93q_&y?_&^@Hmea$Br;mC-4u7w|wDbZOAJ*)*DAZL{PrMN8Ve<TaKB(=kh3;!P*ZL`3Lm}sP2<i9O?j@!{WH%GXxI}p@5f>o86leKQxUNeI0FjLHbaq{<n^k4cpj~H)bf-DoRCD(_&vMDU&LcIOFvzvC=)vRF)1yy^jkuGVbQ(Cdl1zx4ws{@3<Jfs%V&1-(bwtMXLC@=9(c<l~e!;Ca6?0EJw>$qGbq=TGeMyaojMcHRJN=?Bpio-X13#t1cu6WWmhR3}se$+EgLC3FD|C><`sjghjexe25h!wDFJZ@@G)IT?XfA$#by$F|p`jg@f?-s>vOXL8g21m`0myP&~cUswc(2lO12=O)6k<8>f@<~$Q3Z|OZ<88q!7&&NBdj;3p%lo#tS`HWI83{4v(Y6OphU=o`8yWF^kzp-Gje_gdqNMNo=*Q!te^Cw03SL=%mh~Tt_&+!<`ee&^TyWZ@@X#8oaz$MzJ0tn3D_vFVnZsR6RSp|m{2@y~i#ykkN&ZiPNceyFp9`wfCjFniKNAd`IDb)<5=(!j&1spnsR@t?LQE;BDmq1wfu@A2l<W(%1jUwV_YRcQD?2Q=Ab&P52$ctxBLIi!|5a|Ky_s(3eV_EVeMg<(PMO4;M=i>A!D31GE$~0W0UkY^KVHun_3y}Zijdd}uS))E^71K>7rhLu2+uMeYRUg5^={z#_Zp<Oo)=tt(iL^w6CGafG|v<3rk$j85bQ}rm16z}_!jmLuY&w*iMyzWop(8ZNMeC%kUF#CnwAy67G0SX*+H0P*LKQYEAQ5uYFqEgE}_JS_}o;wEq!d+!+oQCAsnON=Av?$<b39E8g&V?a{fHDb_YK2M2T_*peQsS#WeD?MCHCw0ioZIlz-GIAdgVROqZm16-1-sYSU=hvz<ZrSug*@3|%Ub=XT^+Xp&0iZN%lDOmmk;9R5GOdDqI&{&D_@zx#r1W-7{_au5a1Up6Ii{%|9>0)$KCUq)(E;(zuL^f+=!96p>s5QP+Vy^(xUBS4-c_-zL}(Y46>UD4qR95o_1WSkxu3yU{ZO(9(xloD)%oD2A8hcazG;LmPmgG@CAFQOYf73^@3ap>{YiI{&lsEAThtE?K+ra5Z1yPdaEwsO@%?=MGM{b@fdh1d`ZCEMhM5H*v_@9;dppH~|7U*zyJK3j>^g$ORYHQ%g^v=Oh$Arf}?q~JD{j-08JA7V6U+_9#H-bK=}v^uXQ=~sdUTB<z19?|o>9;T6haVnem2l?;Dva-1^Xn&R^3XOHsYY3@itQCPk)<XB{q_I5_n@XLy6Y&@C<*{H+hX0p`5AY-L&ygH=q^@*mR&*opK>h;zk8rhwx$u&4Edc*B7W@0$UJ>{cmn*PGxG(bGqh<*9zqN7~=RYoR9YA*HW&P7gtRep59uYxCjf`Od7Iqb525&Em1EN>n<(!pf9qRcDH6*6as2L>F^OMGnIw~yxG5LXmh{C=Hw+5uX_v|&K7{u1iRM_^09JGL;;tjIOR7)C0uRB;G%LCliIiNde>qCtLa?G_4jO}M#oIjOSukF-RGw}tfX>u1z5Xsk-5luL6OZ^u~`v$kuORup7kaz40>QpL0RN0FmM@?n(gt{}H%GPJ_{}-JQz?+P@=Yn&U8nrBhM$QDe99JycEa+VtF@&>rY%TEM)|?v?uBjLuf%O99>@k@ld-j;*tKPXN=G&<?j+axW)9Ly2gF&9NRY&dUj3R)por;%RpQ$xuyFjzYX4$s-Cf~js@0l3=X;T@t?IELZcYM^XooUhM-J~qC33<x!Ddng*mUG5IsqoXcQ6RW_7Z*+P`A*PEJcJ*RQ}L2zj?O>pfTJcsVl`;j3x+XLyGs?Z*y4>pzJC4Y>t8N*A2mCc*&FRCsW+q4NyGijPCOR#hcA1iCO!rtGGYH8wPNds)E}YN7?<BO>zu#Zc1j}R9U;LvEBj#l(*GdSEcrg|MAsiH5oz#n{xaucPuZrH9P$Dw_Kj!3POiY$9d#mF+7)+xw4~Y#&Y43#;{qihsks33l67@6B)r<K_&HBf@pr<X?Uen?dQjp|To8_$1tL)m#<%pus>`ezK`4aH9~@tO^|QadeEKB<B9-QlpPCbR{=Qm&HZDH_7!V3mq`jqJmiLmnV06o3>?-=@c>9b~xKUg;S6`9;mRwSBmP-eeAY_#rSAYn0)FdrGkzqAFwhU&(_N1ft_a8m`!=L`+AAbM8e*Z83-W}~S_0#R^VFf_(+KOK&0Xz;bx*UF{?qM$#xc{D#ashVA;Wt_Tlw}9$cBn;F_rV(@Uc>%z3wQ>R|LUnt$+;?-=h;mVr_B~XWs}VsA$ErELjH9ktVK&X5r2VLMwGK;-DamA?jq-9M#l7t5^M#}fk?-CS*MkD>{rQ41OIO(9WeFdP7IGmpDawARJYRWqe`gNY?;<T>+g}_@Y_HC-EaPRad_G2^g9|UpiR}-X#y1lU^!2_NqEI~{^y*|pTYNBfI~pg6Lx{)-uv%&lWUxRs8R5daZr4)#GPk`PWx{P!7_l-ymMSnD2i(I7n(J_dhyfW{NulV^N;`fhd=#$f4qyAVcFw$TV1qM7h3d*7H08TP~)EBuFY6<mHH!s<b)C!IDaWIDSN>}dYBY&y^I5y7Y-lKEc|~nvZf_D!TX5h)k&QHjS!N6qtgFB5){O^mtJQ5c|S8PY+6}&-1RZ?R^%5j?44Q=_D@Pf@*GAOURh!D0P`FO^+~v<UGj2xkpIH|N30a_NkQO){lonF1%KBx`lDGxA5G>*zx|FK7Tm(#$y1gchI2(59+{;hSei}SxHOUSvn?*QAj!Yo-jZ58@IUbUr!3mX-Jkpz{(nRoG&0c2`p<y?$+A3)M}V=iBBkMxp$B^PglUZ%N_R9n`00QD)gS)l-!ET&C2^7H5zO&2PmJspeq+o3#0)+)L#J)h-9%S!DM=Un4;#Ls|4Vh7Rv2FZ2<<T0cV8H>36drxw(S6}0H_T1-wdyuG0%;_ui}mDiCk>I<~irvp)LcbPqhdhZFqZJJwjwR=VtyT^p6%IZo>Xy<YLBVt1s9a7A60VpdjwU{xeP?2OK2-bJ95|a5QMI85-rClkD2K64KkPMhA|c`&r0vpS<|`n}7P>Kl{b64SS{<1ADx?v|D)0_ew4x0iXrq0ikm${XY_xgNmDk)vbW6{2!DzSbtc#O($982&kOKkyELX<yh1r=p6VNc9M4B_4ErHu|QBYhemg&4Mb!P+Xk|axvaaABh;F7`y&{`^Iq}`WL{eIK#4u=#&X_I>}~&{0GUF9Gb-fgypn~Fr4MQ#2Imz&z6I8fD}V*6sSPFWII4ReDPjEU%R%<ij9&<ACmp>O*(q;G$vK?=Am>EjfV<EVj?n6z8Pe5SK%W1+!lh~8AMP3>5Vs;S{=(D3+YgKIv=QW4zLh&lbcNY&X>*?hL7S6SOm6|yjBx(46b!Uu&;omanw5stF-L`b-p)~t{hh;?3R4srG~<ZEcyf=a!bas*m_72}EArna1FN_39_L)cd?)_pmL-mvm<ZityTMD+%fe<aO+A81al`lE-pFVgdaq*+R5luJihj9bt7D96?Y?FY&F=JURR404x#)O~8iBKBpy0nR_kUUZYzC+mF0NG)p&u(Tod2m3hI6<w6PJ4QpvLG^@O+{soJSPDqb|u~k?=AR&?3?iA-QIN6OT5~6tVzOAMjFI4%j~9oC~#O;2%A)Dk^eR(ItDywr7WA<9_%bGrbP`$9*|J{xO~f`2T|{P;0nb2m@Ygy^&(G0)wmvc^3KHCVNJ23Bwyrc5F?Fd)5Y-wX?QQDvv)BI(;ySMSe}%KUd>x-pAzM3(3mc8Mgr9ftA}gl4s2z4j&F-AyTk~=sqt*Ih3Nh+bqouvMkIF%l?f!-+R)}jr68z4mE4eVTqg4H`O1S_@gy6%t^gt&WzSc8_>o7*o@|V_w}rs{FB1|<@}+XKasPz%c}3nN&^2p)@lF8#Q$4m|NVA!{eqoGQZ_yBr7wkq2O#Jbyr`)Ezpeko;s5bJ4_cxAwil`WPL-1<OD^+LTg^;y#tbe9Azu2Qsfcld+=dok*{xA+XC3)(o+Gv6ZO@)j*A)w>vZakwoit*SOoQzejztX{ZOhj5ekqjL_!t1`iD(7NQUeL`ti%D5tQ)n9n-b8aAYX$2m-g?WNE{cU<@uBR9C1*{F0(UR^&fSjf~%kXP&>IgEN<co+?@XmKep3-P3x$@|6|P_sm4Un#z+T*{=3wGm^76Byk{@!kr%y0V*SHbd<|axtP`CVHy)cw>3_)WU-3xYUQ)1f{wECcrv7_9P~N)Vi8+MX<IE$^x~!&NNEIPbbCdOdp+6g;h=~!$t@Uyq*#ELZCgDj=h-~KF2(mlm90*#O^?AupYI+gu#Qd{!zZo8vgN_gX+aSMT<-Ofbt*Lf<<Gr>%XeoUX$dHYHX!T~57H(nKvFGh(dr*p)X=iBV)~pgZS16MBw3n6=v@!&IKFHpb$3>q=5EaI8_*Z01&B^_jao%~@4$nnpkAzy=E)i`h0WaFnWE>LG@If;TjO2BF^q$y%jJ+7-2bRVHh>l!%jF)QKEYL~nIeW0sbxR%WnO6V6EXG`SJ7MQhW$S<vB=r9PpQODNDhzN$z(25XIT}hMZ?V~353MxAs|dU28ube<#F<O8mx`RS{wWGXM4Nba5Xbv@5At6!pXWCxBub^WokcQpvbPQKEN5Ie|3lGC>E~QVmSaf6f_LTakJNHRZK!Q!)YdII!zNW-B$El?H+)f5>FcokT56nk<NRamcLsSkFy5ZX(@#YQ3T_{c5%^O+3vw-vp#hOgAz2gbKe&3Qms;(oSCO+&ZCp&D1GB*q9kwGfBNpkBPiWz7TA8(BZUZ0<2>*3A{&_!fWhX4P)9RR&mR@d~9c`prQ=GpnP^dj3)wbF-`_p1J+sJJ0H{F8N3yDUEj7Dtdh2<_bcTwA{!r>?=m1V|HlvpkJu;Rb}gyhMg!{*k7NWP@(FEx6^q>wCaN&NFzkHN`|O99~jv0UR7bIU_g+5+DO;dYeRgK5Dh@F&N6kPdV+>x3DtR4N?k^=8$MsSV~Vwi{#F`{o#-L8WiqnzTALu1Cp-1~{(5=Aht-tlb_L;rzGoY(AmLpr98Pg+Ylz&xCTQ?2{tx!pQ@L;)~GQT~6?ByXGuKx~81PLU`I7h@K#|uq%{{Li}BDY{SF-ql|O&llQMFITZP7n0z(Lo#=_N*=l#pT4$h$GM#Eo5QytAo8C;0PjvJ_vtxHU_DrdA+JD>07O<FqAo#4X{yZ;xq&gn{2ELu6s;y8v?l4lDmn{AS5W61<{Rnyf%zV}GjocxVGS>g$e@Lmc&G?J+rwb}@nH1-*L?4iUwd8L{?@zXY>NgKb!R<jVrYF`%&AirXvwGi~8rD>|5Oaszn-J|+Qn3woI@XNC;i@*O#I)q<k`xMVJ+&Tu@Btvxc_$#Tu`D&?z>kG*l*KpLzs$(sb|eKB9FhOwtvTymTf22X!mHH628x4c*x{VmhMW%(lkiB;*6gga$0hOaKjqkA@VOO!*-cPcSdWn4RqeHnfzh3`fPzT<*OmPsHqHd04O|lfnWkArIkw-9;ylMB-E|(daCELig|a(1d^~X+bpWupGOg%(ZR@jZlTDmab`AF;8}T@HGK!0)lKkL*5d9a{(zmHUzL5HZC2D&C|JxZcX;Y#8DS1B{!9|gasKZ)H>$D8O2E?!4lrnbuu->+D_;s~k>vTJaW!9+KwmSOARFzRBvLGY0gZ=lstCx2NAASJ)ztSV~f<ww1F$xQ{vX}h~nehZD72+vm9{X~<eaVf{u;>2!z-)5<#E3uO7HWl@s9cL+ZI)&Uhb(v!!pOe{+oZmK_`zRY88_4BPc*8*zUe2afZS^}T6$CKw-j5aRPp#72ikOb@;86`+t0uJxuWx56@6f6=1i{*3%+^9z0<(`ZVt1Xr$QGG5gG4dS#-+zlSc3%wH|sIxG7lIZe>&U0*(c)0HVVS0J`Aal|1nOtX4Im@r{pxf2i+VltpG3Iq7<qwV;)9?6+cYO=dCPtk)F1SMOM=HGBN*C$GNxo5kK4TUy<jq7O}TVs_zz#^pNx!_rb}i$>%?P!<>oF45z687W6<^Ap(rV>PraxupCbU5y!Mw}qotl7S(JKZ-%|n55uCAc${#YQ`Q2d28y_0|?;?q#7Dd9#<pfIF~{fh7@Gm96EB|`@xHTS}>f%e=^$!IKNP1*P8Fzj9l~^hGJ{RxG7kp<qp2toB!tb6mj^6Z~we=aM2wsJL;g?830sRhS4qOU{N#Dv2Fpqb1tYAWVc<+pVY%EO3Wda_+t2{^S45Z(hKbtT{wTKNVQvWTgjCtR+56k+up5*A4u^XL6_=<{~6>rcaiC|;zn+(S54}Tx(O#^O>{o6lY_Gtzxv&u@j8F?n?DXF`*_W|J!`1LhCWj5$!NG7w`+rfn_~l|(5&oNqYoyO450r<{GC^W&+G(j<B_QIp9^8!oq~h?m$qLj)Le?I!Qnr9OF<0$KVT)$&G`qSGO930HO7TdpBEDm&QW$<@Xu^?bJV5`uH8kfr?!X|_-dM$^M^0Eix+!l#~$06p{c0mL{$fJ0d2B4{#NKgeEZM;_w4GG+{d^26whs&_!xFNNF+Ld6Y>FsmEw@$Nq`SU{cYoUH+kCO)Cwh#IGW3ajtij$1{VbTmvvFue@7lM*!KDFzds_ii+fRI!?Bm$>?06V;{&DE?UA2Tv#1!WiV<bqo}692{QY<T_U(6n`NJRoPk+3JnAKFe9czFn412Q5v1L6pLCC0w0HSb2!);Qz4s+aHjXCZv>S6d~Ii!KpelBpbYz)Z}{UeHWFhPLjza$H8@VMrY{-5G^YyoiIfQf(@OO{$l3yxt2r~xP1MsT6P7>;{C#2e?@oxveDV3OCPtmMKX3k}i`JvnF<2+)wT>m$9pc=`Ho@a}&8i*I_P-R^Lw-nQh`G`X0`yaoY6Gl!z1sg4`zWeaH24-47edQcCpT&U5<dVE;`yo{f5_?g9rBOw!ZVMNdM$b}KR(4z3?mquc~?E;catbV*CmhjE$v2h~{Ja3zZqV+nO05jH9Zl;i*M36(`FW-Fq%Rm14Kc2k!nq#i`Cm<iauhj~pa>PhDmWU>0??H|2$R$Mt$U-otnuZJhU+zER@DHfa#Fo%AVKYw+<h+4*n#ET-jsGd<qoR+R{_y&}p5R}S_#aOJEO40L5U1^y`RQ(zR5>$>&a8{sNZ|h;URz1oVZ`~v6tA=pKIBHs6FqdT1s`ki6JxupwOe{mMXE01ujDkaSU#P|k9Xp^a@VPCaKsuh!tRbt!|Zjc)qHB$%ssL)$7*b+>b*1*r){QMM|B@y_PG*ytVU0p!SfDh5hvS@6D>X|`-Y7~Ara9VWmC~?d(<25G}S>v8_Ld|lxUQSy)tu`wFNn5)>gX4a92YJ(2b>5+Np72YLH$BaN>MvEg;x|+(vw*pLHQyM-=vb`rf$Y2Oz=uOL;XCGH~%Q1blMZ@=LWiIk|Vu;Se4^KKmcs8s|3vdv<ERK4lOYh)2}g*pM?JgymJQm=h-Z2XgaX#_{mhU%lvOpXl6ndC`qO)+5iXxLgOjHlt6e_7XV5FKv3i7#DWTDzdO@+mek-c?<7|F=fvbPsH0*DL}qKUF!k_YS!55O}nF|W{rBiiJ@5<S=9_Uke!}7(P|5`xwP5~vo%%g2YtP780}iq)NCRdb)ff`wmmlt_;yAjBp^){`P7X>CJbH*mEsEUA>)+X6-8pJYJi^AMLjwdlJPJ_J-I%~Qyb#ANm2-$zZQGgO*^{jbpWBz>aAHd0RPWnNCaF_4}5CH4;ub!gO%sQsz*WvIe!cPBS+vo_ur%DEC)h-Joda3U%>ulFGlWXQ6*XEqXB=CajWE6zw?8~8aY=vaA?95z3}{!h!3~$<uC&$jF<7Emv}u8;*Xuwpi^metWr&*k-xnHGW!X$mzu)b+pK}JcKQ%L8EN%wacB>g)?mRkaD({;e1ghh8ywxVY4ocd%N#A*)=;y@s*SkcYjk>(+0pXk9063dZ{`!)bc1wsxNC}civ?$qTlHjyW%hUx$WywyX5^3;Z|!p@6xlj+!+wsURK4svQf9F};4u?x9NbN;_A>N8qoP-C+8&GI8zB%9VTEo1{)c5}5vs%p5M9s{QHThy-8JJ6MB)RtPZc(*Fq8!8iqM3bSA8rF3td9kKN+8@{<S;bdupe?7^GnQUyO2qRdNwtvJk)QC1kH(OyrVl6iD)UKeHWJgJ~)XH}P9^M8g(Yb|;2Cuha~7leM9|5t3e#ym9pNU;O6pzWL*?zWuW)=#20m<YR(=l3%>556I_;Kdn0(&yVn3zx(4~{^#HQPKvPLX6u3qTlgPjvV%s)22QRv4Y6r8YP7qCKI&P>h`h6EsGIXFkQxgX6xQKM!A*g@e$K%$>HOwiBWR@^)Xl5};D6$qpCT-twf*n(=qU~*CVzncDW}o^1d8pIHrT%w^|wnp?MTe=5rEAgyMELPk?W5{(3BhKr&dqYIQ@Ug4b&m)pSbI3nLco9^$rr!H>1p1%lm4WU2d;SB0fqTDFGSo@dCaa=U$I8WF@M3p4y45`@WJ}TdK*i(KPHXP^e-~Y1P!U9U=;==FRa+FTLD9|Ms8QUjuNxdiF*R;NccXC#C;?bq^Uq<any&tiFEn69BE>{L{bv{WsqM?#d-Nc|o<7sle6au8px~4m#bLKHTYOR<mARs8u8Fa^L$N1xm7RZi<QWDO({Ge=kG(pO!rb^&n-fwm0;|8dv#Xlc}|^<K8gmd;(X{@XP#*!w+^+E*Zg5b5%jerXNw9EAozlJG62e-#Difi_l{gg-|#mA-(O<qxbjQVW93EQI4CE25|kL9dUj9BP6G=ZG8N6USgN$EfJ{XBIY`_VC0bf_r1y{&Ohb4-OGB8s^MA1(=Ym`YOUYxYu$;?`PFILL~1Xo+Hb~baBjc;-M`=@@c{&Tv&bwWxST<f!(h^nRT>7q7rq7m2e}>&|F_@$<(Gf|dpWK5pT5y9v12ms4Htl0s%rF<npp^HiIqj(xvcp&KfMKe9u<-D_!b4vK{GnZyTtjsrrVxb#e3X}j40*iQKApVIVX9{Dq9ifM*t^RdKkdqTn1k)B6T)7^P>dh;mi5YORg&>r36M~{oatjSC(N}e4rM*Sj?BjF`WN_s6XR6`WdI0<iw!w;jMEe{EG6Lu~!4m7s=&c$%O(eDvRFuOZ=ZNM)||K7x_ZMaaYSYcgk)e`Ktd^jo3&iO7Wr5)-(ft8)>Et1d4Dhux;S*^Xo5{hnEdOg9ab+pBrrwx`;ySQhqJOJ}8(n-@kbL>??dbE=APsdu&&+S2#5Ki*9$^*R_75u&Bp@B!^@kb{@B5^Lohh$$N`xz(_g)@&Wbb{2|WYPCH@$i>eR!v(G-D3$S1G&fK^HoPR&-IP3W3<_M1cQVho6^9w@#EqU^Y!ng>yeb_&OFD@dudYj}Dlz`lt7B|MZ^{FU6Oa=a77FP2k{>u6f{GOd<pUCymkATD9jI)3}Z${~TQW=nZPwrw%IzAB;$Un(}z@qa-H<|a{A6Ej1@5ikG9<;|gd0-aYF7ZuD-f<__suhR5L2tlTnsC>n4*a=j{PBq(hM6I=hV@#59j!YT7=F@H25l7qeFR_+_afMG#%%@{Td`-j3xxaLXy3GvYFSFF(QD+*yjP@7a4F6)@=Bq|yx#}`)wu5cu*Y#+*I_ffUkyl_xOvH|Mjqn)2RX+A$!Wnu(oQmRY<4p)JTFn#$MDrx2JN3i+5pC#;LRMqoy1YFPbZ2Gr(*a`t^kPn|2u;J!MEQG<NOh7;qF-Z%)4Z99`Tp+X`EB#GWdl1>Atnw-$$DBc@GFD`IB*aS#n()QF-`sBk4p4J>w!?_t{AliX@Sw>z<wCpf6tJWZU(q9o!RR=kw~;NhkD32~P{I!&Z1)i}srNzSdCNEj$<IaG?)(Ir?afn>b{BY>?V(tQo^5k~^hm0X`{A->RLyVoe*02ns5mj`4Unvs6Q=m-|S*%5go-bbeX#+CX<aTk0Rpfa@|&p@`%|GPQE+uV-a{Kkq$iMHV-NV}9h(z3j#gL#=Cv;h0VQLEgPv-_nz-FrJk60iY@HKi<WO7)F&VQItg!LXA=+SMZQC_{#bNE+U2pC%v{)^>bCE2G~P>MO-D~uf(4~T%tb`ScqX@BgH=5>WANd-p}Fu;qks2rIC2zL6BTbl)&z%WCH%xG!Ogd7-x-KPpOT2YMiq!=US8^?+rg97Z5KOj?~yL9AMG&s3Ul>N*j;bTaWbQg_$kJylN>qP|6cq8ybiTTBD`IwmVvHFxfGCQ@HfD)<eoRuynK2=xc4WQNj(zw_N>Fpa;;NC(Ac77d^EOr?IStjMUn)inrrkmOcB8pwM4-kZ_<LSik#&sW|`rdT^I4^jmWNzmM}Tvodz3CfHV>YJhuIVowe4!vF9V&gY529?+=>zGCK_f%s<ZRy0Y^1v<SJ{PT#y@c*IJ+Z2&!3BotXt%=^p)<|@I;r}T|US_*i>?tt+?UR4c<ND~w7h3GiIP)BU(~9g>+%Lrbqm;T6Sr|*N06(91V<%1jUX5ClapxT?vw;-vOpNGX+bLK+BYrEq*9h&39W*>CqT>$~5q;E&T&cmr)@QY?PfwcE#Xe|7F1r~a5E(ktVu#HDa^d4v@T3*GG?GWHz;4ZZtRiV5Z%lCIwwNW}T9mc~a#-s`9&(-`@9yR|-nO1e{DPn+gfG1ad~3JAH_UHpiS^y;)=?uY`B%CB9$T3gko&l~rc@*&E1rl2uwsd0y$SbyWK7TO_%U~u!;%4yn(S|P0}tO0e=g~YQ?dk#5X}7}N*@X_)(SQ0#CndTKJ#@`tMEU9tCrKDgRFBX#)KSqe{g9gzMgMibOLXNsonA>QV+R;C+TSLO9lRk;^{c+1m{H;{yw#N5AO^1f7tZn^JzQKr=Y`@+<Zrr!TG~}__e~RlB2rspz7b=`m_~YLlSqP$M9$zHT|;wzt24m)>Xu6CkqiAkZ3ZjF9knpWcAK4>)LOIfaLcYVKIN}pR#}%GQ`{?A}{Qp%SsssA`!dB>2=?O4~I<i$rN$ajF9uWusO^EcrgD3{y%L;msD)=Q-Y-InUwu-U(t<E;D0WZo2sllb~zP)Gx@A@IR8-W)n17f*bV-7k$)TZkB4+zaEjh*1Q{`9HMTc6pC-7H2I;jiQvk1-Ud2VM-1^?R8hyd>&J;X6PUDMVRtoXRL_q#_fX}aI`ExaV*x;IQbnR9rx^mPG&$b=n{DZc5^u*BnrWk>69*F5ss*pGR2oUE=tQ30Ci960({tF|{J#H;>#Z{w-T*sC}9s6bA+tgztzFPr)_RI5+t>4|N<H-uhC0{$`FjEfP$XM9_M9kLi)%<Wf!0@pDrSSjW2Orw0^=9z1S;4(8sQI`rBlv&jMW2|a^Kqu7=wU{{<x^bBM#}dPKk!`HdL&i?;r5Ys$!T-Bb0LGml^7e4%9}C-M*&<@s|QUAolE-{>mi$B^pyE8{11uBb579_*s?QgFd;moIDhhQjB{@WNtmLnKS(+PxF8@>#2TFcOFN4AyHnZ3`Ntf$d)x50fm5;Ag$x2-7mu*`bsPa2=EQU&$GzCagZ&>jLV5out;p(?9+B$sT;zY-e8d+xe_2|5&iZpiEa(NsMfb8E3_kck^uL(A!~Ox_)!51bhpgN>c~{(HYF-Bpsej=V`pXf3ko7y?9~Zsksjdfi%6_>fJSzgAZVpn8DZ@9M4-z7nJ=?Y2oJ-<QIF08>{B_O-JQ1BQSRg*jM?fZJ98wi)kCz+{Wd0QtOHvEQbl;@NQDns5x!`7>h$)l-n}b1_|4s@X;7@ozyvUPQ@Tn1o|9{nG)Blyw-;pH<3UT6BaK453^V&|%3&fvk_eYaT;6#be3J$oPCuU+GN`Ej>xOANPq{zmWyo>8@id0dJV8V4<i94QJu~UWY1e{CJqjK$wBPhcEJnyEjc`uwxM+BLcyo*{Owejhkg&Ma=9=F=TPy2a7$7Lm8=UihB`@zZhfj^b#XQKk8%@Ai-Z+~x6^63d~Y8*B~lJH0J&&;WLx4BpG3t96`_#a&Es6_sU;QC$sv`Z~?)FcJ2g#FS9(+>OWP2i6Qg4YGk=W}jMhhGh{{}0{ev5^'
CONFIG={
 'varn':((110,24,24),1.75,'iron',(124,44,37),(71,15,20)),
 'thalyr':((70,92,52),1.75,'forest',(76,104,53),(38,64,35)),
 'eldwen':((60,92,64),1.90,'elf',(105,139,76),(38,88,52)),
 'durnhal':((60,80,48),1.30,'dwarf',(75,99,52),(44,70,44)),
 'khardun':((140,90,40),1.30,'dwarf',(163,103,47),(93,55,24)),
 'myrr':((52,38,70),1.75,'mystic',(67,43,93),(40,25,65)),
 'saltmar':((30,56,110),1.75,'marine',(43,76,140),(19,35,75)),
 'umbral':((34,84,86),1.75,'undead',(43,106,104),(22,58,61)),
 'troll':((112,86,56),2.00,'troll',(108,87,52),(68,55,32)),
 'gigante':((70,84,100),2.30,'giant',(82,101,122),(43,59,79)),
 'hada':((120,168,92),1.65,'fairy',(120,168,92),(72,119,65)),
 'triton':((176,64,58),1.75,'triton',(176,64,58),(106,32,37)),
}
king,H,species,clothrgb,shadowrgb=CONFIG[F]
HEADV,HEADF=json.loads(zlib.decompress(base64.b85decode(HEAD)))
# MakeHuman base head, CC0 1.0 · https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md
em=np.frombuffer(zlib.decompress(base64.b85decode(EMBLEM)),dtype=np.uint8).reshape(128,128,3)/255.
em=np.where(em<=.04045,em/12.92,((em+.055)/1.055)**2.4)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
dest=os.path.abspath(args[0] if args else os.path.join(os.path.dirname(__file__),F+'.glb'))
renderdir=args[args.index('--renders')+1] if '--renders' in args else None
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
rng=random.Random(53)
def lin(c):
 return tuple((v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c)
P={}
def col(k,rgb,kind):P[k]=(lin(rgb),kind)
col('cloth',king,'fabric');col('darkcloth',shadowrgb,'fabric');col('trim',king,'fabric')
col('gold',(190,147,67),'gold');col('silver',(174,185,193),'metal')
col('iron',(91,103,111),'metal');col('darkmetal',(49,57,66),'metal')
col('leather',(113,76,43),'leather');col('hide',(153,108,63),'leather');col('darkhide',(68,44,27),'leather')
col('linen',(172,155,119),'fabric');col('fur',(186,188,182),'fabric')
col('skin',(177,124,91),'skin');col('hair',(73,49,31),'hair');col('eye',(61,48,35),'hair')
col('bone',(192,177,135),'bone');col('mail',(100,110,111),'metal')
col('redmane',(130,32,25),'hair');col('bronze',(151,103,54),'metal')
col('verdigris',(99,126,88),'metal');col('purpleiron',(76,65,99),'metal')
col('sea',(68,160,151),'skin');col('trollskin',(109,130,68),'skin')
col('frost',(105,152,182),'skin');col('paleskin',(209,177,145),'skin')
col('silverhair',(192,203,207),'hair');col('blonde',(187,143,68),'hair')
col('wing',(127,194,179),'wing');col('vein',(180,199,157),'metal')
col('wood',(121,82,46),'leather')
if F=='varn':col('steelF',(131,75,66),'metal')
elif F=='saltmar':col('steelF',(81,128,172),'metal')
elif F in ('durnhal','khardun'):col('steelF',(151,116,65) if F=='khardun' else (102,126,91),'metal')
elif F=='myrr':col('steelF',(77,64,102),'metal')
elif F=='hada':col('steelF',(188,198,207),'metal')
else:col('steelF',(119,133,139),'metal')
if species=='elf' or species=='fairy':P['skin']=P['paleskin']
if species=='troll':P['skin']=P['trollskin']
if F=='khardun':P['mail']=(lin((133,103,63)),'mail')
if species=='giant':P['skin']=P['frost']
if species=='triton':P['skin']=P['sea']
if F=='myrr':col('hair',(49,34,66),'hair')
# Mesh construction uses separate rigid pieces for each joint.
class Builder:
 def __init__(self):self.v=[];self.f=[];self.c=[];self.k=[];self.s=[]
 def add(self,vs,fs,key,smooth=True,colors=None):
  start=len(self.v);base,kind=P[key]
  for i,p in enumerate(vs):
   p=tuple(p);self.v.append(p)
   if colors is not None:c=colors[i]
   else:
    q=Vector(p);n=noise.noise(q*19)*.19+noise.noise(q*61)*.085+noise.noise(q*5)*.17
    dirt=max(0,min(1,(.72-p[2])/.72))*.22 if kind in ('fabric','leather') else 0
    c=tuple(max(0,min(1,b*(1+n-dirt))) for b in base)
   self.c.append((*c[:3],.40 if kind=='wing' else 1))
  for face in fs:
   self.f.append(tuple(start+j for j in face));self.k.append(kind);self.s.append(smooth)
B={};part=''
def add(v,f,key,s=True,colors=None):B[part].add(v,f,key,s,colors)
def start(name):global part;part=name;B[name]=Builder()
def ell(c,r,key,seg=16,rings=10,rot=None):
 v=[];f=[];C=Vector(c)
 for k in range(rings+1):
  b=-pi/2+pi*k/rings
  for j in range(seg):
   a=2*pi*j/seg;p=Vector((r[0]*cos(b)*cos(a),r[1]*cos(b)*sin(a),r[2]*sin(b)))
   if rot:p=rot@p
   v.append(tuple(C+p))
 for k in range(rings):
  for j in range(seg):f.append((k*seg+j,k*seg+(j+1)%seg,(k+1)*seg+(j+1)%seg,(k+1)*seg+j))
 add(v,f,key)
def tube(pts,rad,key,n=5,closed=False):
 pts=[Vector(p) for p in pts];v=[];f=[]
 for i,p in enumerate(pts):
  d=(pts[(i+1)%len(pts)]-pts[(i-1)%len(pts)] if closed else pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
  u=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized();w=d.cross(u).normalized()
  r=rad[i] if isinstance(rad,(tuple,list)) else rad
  for j in range(n):v.append(tuple(p+r*(u*cos(2*pi*j/n)+w*sin(2*pi*j/n))))
 for i in range(len(pts) if closed else len(pts)-1):
  for j in range(n):f.append((i*n+j,i*n+(j+1)%n,((i+1)%len(pts))*n+(j+1)%n,((i+1)%len(pts))*n+j))
 if not closed:f.extend([tuple(reversed(range(n))),tuple((len(pts)-1)*n+j for j in range(n))])
 add(v,f,key)
 if not closed:B[part].s[-2:]=[False,False]
def loft(rows,key,n=24,wr=0):
 if key=='cloth' and len(rows)>4 and n>=24:
  dense=[]
  for a,b in zip(rows,rows[1:]):
   dense.append(a);dense.append(tuple((x+y)/2 for x,y in zip(a,b)))
  rows=dense+[rows[-1]]
 v=[];f=[]
 for k,(z,x,y,rx,ry) in enumerate(rows):
  for j in range(n):
   a=2*pi*j/n;w=1+wr*(.6*sin(5*a+1.7*k)+.4*sin(9*a-1.2*k))
   v.append((x+rx*cos(a)*w,y+ry*sin(a)*w,z))
 for k in range(len(rows)-1):
  for j in range(n):f.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
 f.extend([tuple(reversed(range(n))),tuple((len(rows)-1)*n+j for j in range(n))])
 add(v,f,key)
 B[part].s[-2:]=[False,False]
def ring(z,x,y,rx,ry,key,r=.004):
 tube([(x+rx*cos(2*pi*j/24),y+ry*sin(2*pi*j/24),z) for j in range(24)],r,key,5,True)
def sheet(rows,key,s=True):
 n=len(rows[0]);v=[p for row in rows for p in row]
 f=[(k*n+j,k*n+j+1,(k+1)*n+j+1,(k+1)*n+j) for k in range(len(rows)-1) for j in range(n-1)]
 add(v,f,key,s)
def limb(a,b,profile,key,wr=0,n=16):
 a=Vector(a);b=Vector(b);d=(b-a).normalized();u=d.cross(Vector((0,1,0))).normalized();w=d.cross(u).normalized()
 rows=[]
 for t,r in profile:
  c=a.lerp(b,t);rows.append([tuple(c+r*(1+wr*sin(5*q+9*t))*(u*cos(q)+w*sin(q))) for q in [2*pi*j/n for j in range(n+1)]])
 sheet(rows,key)
def spline(pts,steps=2):
 p=[Vector(x) for x in pts];res=[]
 for i in range(len(p)-1):
  a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(i+2,len(p)-1)]
  for j in range(steps):
   t=j/steps;res.append(tuple(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)))
 return res+[tuple(p[-1])]
def sample_em(u,v):
 x=max(0,min(127,(u+1)*63.5));y=max(0,min(127,(v+1)*63.5))
 a=int(x);b=int(y);aa=min(127,a+1);bb=min(127,b+1);tx=x-a;ty=y-b
 return tuple((em[b,a]*(1-tx)*(1-ty)+em[b,aa]*tx*(1-ty)+em[bb,a]*(1-tx)*ty+em[bb,aa]*tx*ty).tolist())
def badge(cx,y,cz,rx,rz):
 v=[];f=[];colors=[];n=32;rings=8
 for k in range(rings+1):
  r=max(.001,k/rings)
  for j in range(n):
   a=2*pi*j/n;u=r*cos(a);w=r*sin(a)
   v.append((cx+rx*u,y-.003*(1-r*r),cz+rz*w));colors.append(sample_em(u,w))
 for k in range(rings):
  for j in range(n):f.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
 add(v,f,'cloth',True,colors)
 tube([(cx+rx*cos(2*pi*j/n),y,cz+rz*sin(2*pi*j/n)) for j in range(n)],.003,'gold',6,True)
def fy(x,z):
 prof=[(.67,.23,.135),(.85,.206,.127),(.98,.18,.12),(1.08,.18,.123),(1.25,.216,.139),(1.38,.23,.133),(1.44,.15,.10)]
 i=next((i for i in range(len(prof)-1) if z<=prof[i+1][0]),len(prof)-2)
 a,b=prof[i],prof[i+1];t=max(0,min(1,(z-a[0])/(b[0]-a[0])))
 rx=a[1]*(1-t)+b[1]*t;ry=a[2]*(1-t)+b[2]*t
 return -ry*sqrt(max(.025,1-(x/rx)**2))
def cape(key,long=True,rag=False):
 rows=[]
 for k in range(13):
  t=k/12;row=[]
  for j in range(33):
   a=-.15+(pi+.30)*j/32;wave=(.012+.027*t)*sin(9*a+1.4*t)+.006*sin(17*a-2*t)
   z=1.44-(.88 if long else .55)*t
   if rag:z-=t**5*(.06+.06*sin(13*a)+.025*sin(27*a))
   row.append(((.235+.12*t+wave)*cos(a),(.145+.055*t+wave)*sin(a)+.025+.05*t,z))
  rows.append(row)
 sheet(rows,key)
 if not rag:
  for j in (0,32):tube([r[j] for r in rows],.004,'gold')
  tube(rows[-1],.004,'gold')
 for k in range(2):
  tube(spline([(-.18,.15,1.43-k*.045),(0,.20+k*.02,1.37-k*.055),(.18,.15,1.43-k*.045)]),.008,key)
def mantle(key):
 rows=[]
 for k in range(6):
  t=k/5
  rows.append([((.105+.19*t)*cos(a),(.09+.075*t)*sin(a),1.49-.15*t*t+.01*cos(4*a)*t)
   for a in [2*pi*j/40 for j in range(41)]])
 sheet(rows,key);tube(rows[-1][:-1],.004,'gold',6,True)
def hood(key):
 rows=[]
 for k in range(11):
  t=k/10;fac=.98*sqrt(max(.0001,1-t**4))+.02
  rows.append([(.13*fac*(1+.08*sin(pi*t))*cos(a)*(1-.1*max(0,sin(a))),
   (-.084-.026*max(0,sin(a))+.022*max(0,-sin(a)))*(1-t)+.16*t+.007*sin(5*a)*sin(pi*t),
   1.603+.148*fac*(1+.08*sin(pi*t))*sin(a)+.012*fac*max(0,sin(a))**10)
   for a in [2*pi*j/32 for j in range(33)]])
 sheet(rows,key);tube(rows[0][:-1],.005,'gold',6,True)
def shield(unit):
 # A curved face with vertex colors sampled from the faction's heraldic plate.
 roundshape=F in ('eldwen','khardun','myrr','umbral','troll','durnhal','hada','triton','gigante') and unit!='bal'
 pavise=unit=='bal'
 v=[];faces=[];colors=[];nx=64;ny=64
 def xy(u,w):
  if F=='triton' and not pavise:
   return u*(.24+.76*(w+1)/2)*sqrt(max(0,1-w*w/3)),w-.13*u*u*max(0,w)**3+.035*cos(6*pi*u)*max(0,w)**6
  if roundshape:
   return u*sqrt(max(0,1-w*w/2)),w*sqrt(max(0,1-u*u/2))
  width= (min(1,.035+1.75*(w+1)) if not pavise else min(1,.2+2.4*(w+1)))
  return u*width,w
 for k in range(ny+1):
  w=2*k/ny-1
  for j in range(nx+1):
   u=2*j/nx-1;x,z=xy(u,w);r2=x*x+z*z
   ridge=.009*cos(17*math.atan2(x,z+1.05))*max(0,1-r2) if F=='triton' and not pavise else 0
   sx,sz=(.36,.36) if roundshape and F!='triton' else ((.34,.41) if F=='triton' and not pavise else (.25,.46))
   v.append((sx*x,-.035-.045*max(0,1-r2)-ridge,sz*z))
   colors.append(sample_em(u,max(-.98,min(.98,w/.78))))
 for k in range(ny):
  for j in range(nx):a=k*(nx+1)+j;faces.append((a,a+1,a+nx+2,a+nx+1))
 add(v,faces,'wood' if F=='troll' else 'cloth',True,colors)
 edge=[v[j] for j in range(nx+1)]+[v[k*(nx+1)+nx] for k in range(1,ny+1)]+[v[ny*(nx+1)+j] for j in reversed(range(nx))]+[v[k*(nx+1)] for k in reversed(range(1,ny))]
 tube(edge,.012,'gold' if F not in ('troll','umbral') else 'hide',6,True)
 for p in edge[::max(1,len(edge)//16)]:ell(p,(.009,.007,.009),'silver',8,5)
 if F=='troll':
  for x in (-.16,0,.16):
   tube([(x,-.085,-.28),(x,-.085,.30)],.004,'hide')
  for z in (-.22,.22):tube([(-.23,-.066,z),(0,-.09,z),(.23,-.066,z)],.009,'linen')
 if F=='triton':
  for j in range(9):
   a=pi*j/8
   tube([(0,-.085,-.34),(.11*cos(a),-.082,.06),(.23*cos(a),-.044,.36*sin(a))],.004,'silver')
 tube([(-.06,.045,-.13),(-.06,.09,0),(-.06,.045,.13)],.018,'darkhide')
def skull():
 ell((0,.003,1.627),(.096,.086,.098),'bone',22,14)
 ell((0,-.023,1.551),(.070,.061,.052),'bone',18,10)
 for s in (-1,1):
  ell((s*.041,-.075,1.616),(.034,.018,.031),'darkmetal',14,9)
  tube(spline([(s*.009,-.089,1.633),(s*.04,-.092,1.646),(s*.078,-.065,1.632)]),.008,'bone')
  ell((s*.074,-.061,1.585),(.024,.024,.022),'bone',12,8)
  tube([(s*.064,-.023,1.57),(s*.059,-.063,1.53),(s*.036,-.075,1.52)],.011,'bone')
 add([(-.013,-.089,1.582),(.013,-.089,1.582),(0,-.092,1.608)],[(0,1,2)],'darkmetal')
 for j in range(7):ell(((j-3)*.014,-.077,1.539),(.006,.009,.014),'bone',8,5)
def ear(s):
 v=[(s*.082,.0,1.592),(s*.10,-.023,1.632),(s*.169,.015,1.663),(s*.123,.025,1.597)]
 add(v,[(0,1,2),(0,2,3)],'skin')
 tube([v[0],v[1],v[2],v[3]],.004,'skin')
def helmet(closed=False):
 loft([(1.626,0,.003,.111,.101),(1.653,0,.004,.11,.101),(1.69,0,.007,.093,.09),
       (1.722,0,.008,.063,.062),(1.746,0,.008,.023,.027)],'steelF',28)
 ring(1.632,0,.003,.112,.102,'gold',.004)
 for j in range(12):
  a=2*pi*j/12;ell((.112*cos(a),.003+.102*sin(a),1.646),(.004,.004,.004),'gold',8,5)
 if closed:
  rows=[]
  for z,w,y in [(1.492,.067,-.104),(1.54,.092,-.137),(1.585,.10,-.146),(1.63,.105,-.134)]:
   rows.append([(w*u,y+.04*u*u,z+.003*abs(u)) for u in [2*j/12-1 for j in range(13)]])
  sheet(rows,'steelF')
  sheet([[(x,-.148+.04*(x/.10)**2,z) for x in [(-.091+.182*j/12) for j in range(13)]] for z in (1.604,1.617)],'darkmetal')
  tube([(0,-.106,1.50),(0,-.15,1.58),(0,-.141,1.63)],.005,'gold')
  for x in (-.061,-.039,-.018,.018,.039,.061):
   y=-.141+.04*(x/.1)**2
   tube([(x,y,1.54),(x,y-.001,1.566)],.002,'darkmetal')
 else:
  for s in (-1,1):
   sheet([[(s*(x+.004*sin(pi*j/6)),-.015+w*(2*j/6-1),z) for j in range(7)]
    for z,x,w in [(1.544,.099,.034),(1.584,.108,.045),(1.63,.107,.039)]],'steelF')
 if F=='varn' or F=='saltmar':
  key='redmane' if F=='varn' else 'cloth'
  for i in range(13):
   u=(i-6)/6
   pts=spline([(u*.012,.063,1.703),(u*.027,.035,1.785-abs(u)*.018),
     (u*.034,-.035,1.815-abs(u)*.025),(u*.024,-.093,1.745-abs(u)*.01)],4)
   tube(pts,[.002+.006*sin(pi*j/(len(pts)-1)) for j in range(len(pts))],key,6)
 elif species=='dwarf':
  tube(spline([(0,-.095,1.65),(0,0,1.755),(0,.10,1.65)]),.012,'gold')
 else:
  tube(spline([(0,-.099,1.65),(0,0,1.754),(0,.103,1.65)]),.006,'gold')
def body(unit):
 # Boots, trousers and the layered under-tunic.
 for s in (-1,1):
  x=s*.126;y=.012 if s>0 else -.025
  if species=='troll':
   loft([(.055,x,y,.065,.064),(.17,x,y,.069,.068),(.31,x,y,.086,.079),(.43,x,y,.08,.075),
    (.51,x,y,.092,.085),(.65,x*.85,y,.11,.10),(.88,x*.65,y,.105,.094)],'skin',22,.04)
   ell((x,y-.057,.058),(.079,.14,.052),'skin',16,9)
   for j in range(4):
    ell((x+(j-1.5)*.030,y-.168,.037),(.019,.043,.027),'skin',10,6)
   continue
  legkey='darkcloth' if unit!='exp' else 'linen'
  if species=='undead':
   for dx in (-.025,.025):tube([(x+dx,y,.43),(x+dx*1.2,y,.60),(x+dx*.7,y,.85)],[.014,.018,.022],'bone',8)
   for z in (.48,.53,.59,.66,.73):ring(z,x,y,.051,.055,'linen',.008)
  else:
   loft([(.36,x,y,.068,.066),(.43,x,y,.079,.074),(.47,x,y,.074,.072),(.51,x,y,.088,.08),
     (.55,x,y,.084,.08),(.62,x*.86,y,.102,.093),(.73,x*.76,y,.108,.10),(.90,x*.66,y,.095,.09)],legkey,20,.065)
   for z in (.46,.52,.59):
    tube(spline([(x-.06,y-.04,z+.01),(x-.02,y-.076,z),(x+.025,y-.078,z-.008),(x+.06,y-.04,z+.002)]),.003,legkey)
  if species=='triton':
   loft([(.052,x,y,.064,.064),(.16,x,y,.063,.065),(.27,x,y,.072,.072),(.38,x,y,.077,.073),(.43,x,y,.079,.074)],'skin',20,.03)
   ell((x,y-.061,.052),(.075,.143,.043),'skin',16,8)
   for j in range(4):
    xx=x+(j-1.5)*.029
    tube([(xx,y-.11,.05),(xx+(j-1.5)*.007,y-.20,.026)],[.014,.006],'skin',7)
   add([(x-.066,y-.10,.04),(x+.066,y-.10,.04),(x+.073,y-.19,.025),(x-.073,y-.19,.025)],[(0,1,2,3)],'skin')
  else:
   boot='steelF' if unit=='gua' or species in ('giant','fairy') else 'leather'
   loft([(.025,x,y,.067,.07),(.12,x,y,.06,.062),(.22,x,y,.068,.067),(.32,x,y,.077,.074),(.40,x,y,.084,.079)],boot,22,.03)
   loft([(.018,x,y-.064,.073,.14),(.043,x,y-.069,.076,.144),(.07,x,y-.066,.071,.13),
    (.102,x,y-.039,.064,.105),(.135,x,y,.061,.066)],boot,22)
   loft([(.002,x,y-.063,.072,.139),(.014,x,y-.063,.079,.146),(.029,x,y-.063,.075,.144)],'darkhide',24)
   ring(.028,x,y-.064,.075,.142,'hide',.003)
   cuff='fur' if species=='giant' else ('steelF' if unit=='gua' else 'hide')
   loft([(.35,x,y,.088,.083),(.38,x,y,.095,.087),(.433,x,y,.087,.083)],cuff,22,.045)
   if unit=='gua':
    sheet([[(x+w*u,y-.071-.015*(1-u*u),z) for u in [2*j/8-1 for j in range(9)]]
      for z,w in [(.13,.05),(.25,.064),(.38,.056)]],'steelF')
    tube([(x,y-.089,.14),(x,y-.089,.36)],.004,'gold')
   else:
    for z in (.15,.22,.29):
     tube(spline([(x-.056,y-.04,z+.008),(x-.02,y-.065,z),(x+.03,y-.065,z-.005),(x+.06,y-.04,z+.004)]),.003,'hide')
 if species=='undead':
  # Exposed rib cage and spine.
  tube([(0,.054,.94),(0,.065,1.39)],.021,'bone',9)
  for k in range(7):
   z=1.08+k*.047;w=.13+.07*sin(pi*k/8)
   for s in (-1,1):
    tube(spline([(0,.055,z),(s*w,.025,z+.012),(s*w*.83,-.085,z-.017),(s*.018,-.12,z-.035)]),.012,'bone',7)
  tube([(0,-.12,1.09),(0,-.135,1.35)],.019,'bone',8)
  loft([(.73,0,0,.226,.13),(.91,0,0,.18,.12),(1.02,0,0,.17,.11)],'darkcloth',24,.08)
 elif species=='troll':
  loft([(.91,0,0,.18,.12),(1.06,0,0,.18,.12),(1.24,0,0,.23,.14),(1.38,0,0,.23,.13),(1.43,0,0,.14,.10)],'skin',24,.02)
  loft([(.91,0,0,.20,.126),(.96,0,0,.193,.123),(1.0,0,0,.18,.12)],'leather',22,.04)
  for yy in (-.14,.14):
   sheet([[(u*w,yy+(.014 if yy>0 else -.014)*sin(pi*j/6),z) for j,u in enumerate([2*k/6-1 for k in range(7)])]
     for z,w in [(.63,.012),(.71,.082),(.83,.125),(.95,.14)]],'leather')
  tube(spline([(-.18,-.07,1.42),(-.09,-.14,1.29),(.04,-.15,1.13),(.18,-.07,1.02)]),.024,'leather',8)
  ell((-.13,-.16,.97),(.048,.035,.057),'bone',12,8)
  for sx in (-1,1):ell((-.13+sx*.019,-.189,.979),(.011,.008,.012),'darkmetal',8,5)
  for j in range(3):ell((-.13+(j-1)*.012,-.185,.938),(.005,.006,.012),'bone',8,5)
 else:
  robe=unit=='cle'
  bottom=.08 if robe else .72
  rows=[(bottom,0,0,.29 if robe else .233,.17 if robe else .137)]
  if robe:
   for k in range(1,12):
    t=k/12;rows.append((bottom+(1.0-bottom)*t,0,0,.29*(1-t)+.18*t,.17*(1-t)+.12*t))
  else:rows.extend([(.80,0,0,.217,.133),(.91,0,0,.19,.122)])
  rows.extend([(1.0,0,0,.18,.12),(1.10,0,0,.183,.124),(1.23,0,0,.216,.139),
      (1.37,0,0,.23,.133),(1.43,0,0,.15,.10),(1.45,0,0,.09,.08)])
  loft(rows,'cloth',32,.055 if robe else .025)
  ring(bottom+.012,0,0,rows[0][3],rows[0][4],'gold',.004)
  if unit in ('lan','bal','gua'):
   # Front surcoat, split below the belt.
   for s in (-1,1):
    rr=[]
    for z,inside,out in [(.74,.018,.207),(.85,.018,.20),(1.00,0,.176),(1.15,0,.19),(1.30,0,.20),(1.40,0,.16)]:
     rr.append([(s*(inside+(out-inside)*j/8),fy(s*(inside+(out-inside)*j/8),z)-.015,z) for j in range(9)])
    sheet(rr,'cloth' if unit!='gua' else 'darkcloth')
    tube([r[0] for r in rr[:3]],.004,'gold');tube(rr[0],.005,'gold')
  if unit=='bal':
   # Stitched quilt channels.
   for s in (-1,1):
    for j in range(5):
     x=s*(.025+j*.04)
     tube([(x,fy(x,z)-.019,z) for z in (.76,.85,.95,1.06,1.16,1.27,1.37)],.0025,'darkcloth')
    for z in (.82,.92,1.12,1.22,1.32):
     for x in (.05,.13):
      ell((s*x,fy(s*x,z)-.023,z),(.004,.003,.004),'gold',8,5)
  if unit=='exp' or species in ('forest','elf'):
   for s in (-1,1):
    rr=[]
    for z,inn,out in [(.82,.125,.205),(1.0,.11,.18),(1.18,.13,.20),(1.35,.15,.216),(1.41,.13,.18)]:
     rr.append([(s*(inn+(out-inn)*j/4),fy(s*(inn+(out-inn)*j/4),z)-.024,z) for j in range(5)])
    sheet(rr,'hide' if species=='elf' else 'leather')
    tube([r[0] for r in rr],.004,'gold')
  if unit=='gua':
   # Contoured cuirass, overlapping waist lames.
   rr=[]
   for z,w,y in [(1.04,.17,-.14),(1.14,.19,-.15),(1.28,.213,-.16),(1.38,.19,-.14),(1.42,.12,-.11)]:
    rr.append([(w*u,y+.060*u*u,z) for u in [2*j/12-1 for j in range(13)]])
   sheet(rr,'steelF');tube([r[6] for r in rr],.005,'gold')
   for z in (1.04,1.075,1.11):
    tube([(x,-.149+.05*(x/.17)**2,z) for x in [-.17+.34*j/12 for j in range(13)]],.004,'gold')
  if species=='giant':
   for k in range(5):
    z=1.08+k*.062
    for j in range(5):
     x=(j-2)*.071+(k%2)*.02
     y=fy(x,z)-.032
     add([(x-.035,y,z+.035),(x+.035,y,z+.035),(x+.025,y-.01,z),(x,y-.015,z-.023),(x-.025,y-.01,z)],
      [(0,1,2,3,4)],'steelF')
  if unit=='cle':
   for s in (-1,1):
    rr=[[(s*(.022+.054*j/4),fy(s*(.022+.054*j/4),z)-.026,z) for j in range(5)] for z in (.13,.40,.72,1.0,1.20,1.40)]
    sheet(rr,'darkcloth');tube([r[0] for r in rr],.004,'gold')
   badge(0,-.173,1.28,.064,.075)
  elif unit in ('lan','gua'):
   badge(0,-.18 if unit=='gua' else -.167,1.27,.038,.045)
  if unit=='lan':
   # Segmented medium cuirass, visible beneath the heraldic clasp.
   for s in (-1,1):
    rows=[]
    for z,lo,hi in [(1.05,.10,.17),(1.15,.10,.19),(1.29,.11,.208),(1.39,.10,.18)]:
     rows.append([(s*(lo+(hi-lo)*j/5),fy(s*(lo+(hi-lo)*j/5),z)-.027,z) for j in range(6)])
    sheet(rows,'steelF');tube([r[0] for r in rows],.004,'gold')
  if unit=='gua':
   for s in (-1,1):
    x=s*.126
    ell((x,-.045,.47),(.079,.05,.075),'steelF',16,10)
    sheet([[(x+w*u,-.073-.018*(1-u*u),z) for u in [2*j/8-1 for j in range(9)]]
      for z,w in [(.51,.056),(.60,.075),(.72,.083),(.77,.075)]],'steelF')
    tube([(x,-.094,.52),(x,-.094,.64),(x,-.094,.75)],.004,'gold')
  if species=='triton':
   # Overlapping scales on the cuirass.
   for row in range(6):
    z=1.09+row*.049
    for j in range(6):
     x=(j-2.5)*.060+(row%2)*.015
     y=fy(x,z)-.03
     add([(x-.027,y,z+.022),(x+.027,y,z+.022),(x+.024,y-.005,z),
          (x,y-.009,z-.021),(x-.024,y-.005,z)],[(0,1,2,3,4)],'steelF')
  if species=='dwarf' and unit in ('lan','bal','gua'):
   ring(1.42,0,0,.115,.095,'gold',.004)
 # Waist belt and pouch.
 loft([(.958,0,0,.205,.16),(.975,0,0,.209,.165),(1.028,0,0,.204,.16)],'leather',28)
 ring(.97,0,0,.21,.166,'hide',.003)
 tube([(-.036,-.173,.964),(.036,-.173,.964),(.036,-.173,1.024),(-.036,-.173,1.024)],.006,'gold',7,True)
 ell((-.158,-.128,.927),(.065,.04,.074),'leather',14,9)
 ell((-.158,-.158,.955),(.058,.017,.038),'hide',14,8)
 ell((-.158,-.176,.94),(.008,.005,.008),'gold',8,5)
 if unit in ('gua','cle','exp') or species in ('iron','elf','mystic','marine','undead'):
  cape('darkcloth' if F in ('varn','myrr','saltmar') else 'cloth',True,species=='undead')
 if unit in ('gua','cle','exp') or species in ('forest','elf','mystic'):
  mantle('cloth')
 if species=='giant':
  loft([(1.37,0,0,.21,.13),(1.43,0,0,.17,.11),(1.48,0,0,.10,.08)],'fur',24,.14)
 if F=='khardun':
  loft([(1.38,0,0,.121,.105),(1.44,0,0,.092,.083),(1.50,0,0,.077,.073)],'mail',24,.025)
  loft([(.72,0,0,.237,.143),(.77,0,0,.23,.14),(.84,0,0,.209,.13)],'mail',26,.025)
 if species=='fairy':
  # Silver breast plates above the leaf skirt.
  sheet([[(w*u,y+.047*u*u,z) for u in [2*j/12-1 for j in range(13)]]
   for z,w,y in [(1.05,.16,-.132),(1.17,.186,-.149),(1.29,.21,-.153),(1.39,.17,-.133)]],'steelF')
  tube([(0,-.137,1.06),(0,-.152,1.18),(0,-.156,1.30),(0,-.136,1.39)],.004,'gold')
 if species=='fairy':
  # Overlapping pointed leaf skirt.
  for j in range(16):
   a=2*pi*j/16;rr=[]
   for k in range(6):
    t=k/5;r=.19+.067*t;w=.042*sin(pi*(.08+.92*t))
    rr.append([(r*cos(a)+u*w*(-sin(a)),r*.67*sin(a)+u*w*cos(a),.99-.30*t) for u in (-1,0,1)])
   sheet(rr,'cloth');tube([r[1] for r in rr],.002,'gold')
def quiver():
 # Empty carrying case, with an open rim.
 a=Vector((-.16,.16,.96));b=Vector((.14,.18,1.47))
 limb(a,b,[(0,.054),(.08,.065),(.85,.074),(1,.078)],'leather',.02,18)
 d=(b-a).normalized();u=d.cross(Vector((0,1,0))).normalized();v=d.cross(u).normalized()
 for t,r in [(.08,.065),(.3,.068),(.84,.074),(1,.079)]:
  c=a.lerp(b,t)
  tube([tuple(c+r*(u*cos(q)+v*sin(q))) for q in [2*pi*j/24 for j in range(24)]],.005,'gold' if t==1 else 'hide',6,True)
 ell(tuple(b-d*.025),(.052,.035,.025),'darkhide',12,7)
def wings():
 for s in (-1,1):
  for lower in (0,1):
   root=Vector((s*.10,.12,1.35-lower*.07))
   tip=Vector((s*(.68-lower*.12),.23+lower*.08,1.70-lower*.55))
   d=tip-root;perp=Vector((-d.z,0,d.x)).normalized()
   rows=[]
   for k in range(13):
    t=k/12;c=root.lerp(tip,t);c.y+=.035*sin(pi*t)
    w=.073*sin(pi*t)**.75
    rows.append([tuple(c+perp*w*u+Vector((0,.014*(1-u*u)*sin(pi*t),0))) for u in (-1,0,1)])
   sheet(rows,'wing')
   tube([r[0] for r in rows],.002,'vein',5);tube([r[2] for r in rows],.002,'vein',5)
   tube([r[1] for r in rows],.0025,'vein',5)
   for k in (3,5,7,9):
    tube([rows[k-2][1],rows[k][0]],.0016,'vein',5)
    tube([rows[k-2][1],rows[k][2]],.0016,'vein',5)
def head(unit):
 loft([(1.39,0,0,.073,.07),(1.48,0,0,.063,.062),(1.54,0,0,.060,.060)],'bone' if species=='undead' else 'skin',18)
 if species=='undead':skull()
 else:
  add(HEADV,HEADF,'skin')
  for s in (-1,1):
   ell((s*.0323,-.073,1.588),(.015,.013,.011),'linen',12,7)
   ell((s*.0323,-.0855,1.588),(.005,.0025,.005),'eye',10,6)
   tube(spline([(s*.012,-.089,1.606),(s*.032,-.091,1.613),(s*.057,-.08,1.611),(s*.071,-.069,1.604)]),.004,'hair',6)
   if species in ('elf','fairy','troll','triton'):ear(s)
  if species=='troll':
   ell((0,-.117,1.588),(.036,.043,.039),'skin',16,10)
   for s in (-1,1):
    tube([(s*.052,-.083,1.536),(s*.059,-.102,1.556),(s*.063,-.099,1.573)],[.014,.009,.001],'bone',8)
  if species in ('iron','forest','marine','mystic') and unit in ('lan','gua'):
   for j in range(11):
    x=(j-5)*.012
    tube([(x,-.078+abs(x)*.12,1.544),(x*.95,-.08+abs(x)*.12,1.515)], [.005,.002],'hair',5)
  if species in ('dwarf','giant'):
   beard='silverhair' if species=='giant' else ('blonde' if F=='durnhal' else 'hair')
   ell((0,-.061,1.529),(.087,.042,.072),beard,18,10)
   for j in range(13):
    x=(j-6)*.012
    tube(spline([(x,-.086,1.563),(x*1.02,-.10,1.52),(x*.78,-.088,1.47)]),[.009]*(7),'%s'%beard,6)
   if F=='durnhal':
    for j in range(3):
     tube([( .009*sin(k*2.3+j),-.091-.008*cos(k*2.3+j),1.50-k*.015) for k in range(8)],.006,beard,6)
    ell((0,-.09,1.393),(.014,.014,.011),'gold',10,6)
   if F=='khardun':
    for s in (-1,1):
     for j in range(3):
      pts=[(s*(.033+.009*sin(k*2.3+j)),-.089-.009*cos(k*2.3+j),1.52-k*.014) for k in range(7)]
      tube(pts,.006,beard,6)
     ring(1.437,s*.034,-.087,.013,.012,'gold',.003)
  if species not in ('dwarf','giant','troll'):
   scalp=[f for f in HEADF if (sum(HEADV[i][2] for i in f)/len(f))>1.664]
   add([(x*1.016,y*1.018,z+.0015) for x,y,z in HEADV],scalp,'silverhair' if species=='fairy' else 'hair')
  if species=='fairy':
   ell((0,.13,1.42),(.095,.055,.31),'silverhair',20,12)
   for j in range(13):
    x=(j-6)*.014
    tube(spline([(x,.07,1.67),(x*1.05,.17,1.49),(x*.95,.19,1.25),(x*.75,.20,1.13)]),.006,'silverhair')
  if species=='triton':
   for s in (-1,1):
    vs=[(s*.08,.02,1.62),(s*.16,.06,1.70),(s*.13,.06,1.59)]
    add(vs,[(0,1,2)],'skin');tube(vs,.004,'gold')
   add([(-.025,.0,1.71),(0,.05,1.79),(.025,.0,1.71)],[(0,1,2)],'skin')
 if unit in ('bal','lan','gua') and species not in ('fairy','troll','triton'):
  helmet(unit=='gua')
 elif species=='undead' and unit!='cle':helmet(unit=='gua')
 elif unit=='exp' or species in ('forest','elf','mystic'):
  hood('darkcloth' if species=='mystic' else 'cloth')
 if species=='giant':
  loft([(1.435,0,.005,.13,.10),(1.465,0,.005,.14,.105),(1.49,0,.005,.09,.08)],'fur',24,.12)
def arms(unit,parents,pivots):
 for s,side in [(-1,'der'),(1,'izq')]:
  sh=Vector((s*.205,0,1.367));el=Vector((s*.322,-.005,1.16));wr=Vector((s*.399,-.017,.972))
  upper='brazo_'+side;lower='antebrazo_'+side;palm='palma_'+side
  start(upper);parents[upper]='root';pivots[upper]=sh
  sleeve='skin' if species in ('troll','triton') else ('bone' if species=='undead' else ('mail' if unit in ('lan','gua') else 'cloth'))
  limb(sh,el,[(0,.077),(.16,.085),(.33,.08),(.52,.075),(.72,.07),(1,.06)],sleeve,.05)
  if unit in ('lan','bal','gua') and species not in ('troll','triton'):
   armor='steelF' if unit=='gua' or species=='fairy' else ('bronze' if species=='dwarf' else 'leather')
   axis=(el-sh).normalized();u=axis.cross(Vector((0,1,0))).normalized();v=axis.cross(u).normalized()
   rows=[]
   for t,r in [(-.22,.036),(-.10,.073),(.04,.099),(.23,.105),(.43,.095)]:
    c=sh+(el-sh)*t
    rows.append([tuple(c+r*(u*cos(q)+v*sin(q))) for q in [2*pi*j/20 for j in range(21)]])
   sheet(rows,armor);tube(rows[-1][:-1],.005,'gold',6,True)
   for t,r in [(.46,.089),(.60,.08)]:
    limb(sh,el,[(t,r),(t+.10,r-.006)],armor)
   for q in [2*pi*j/8 for j in range(8)]:
    p=sh+(el-sh)*.36+.099*(u*cos(q)+v*sin(q));ell(tuple(p),(.005,.005,.005),'gold',8,5)
  elif species not in ('troll','triton','undead'):
   limb(sh,el,[(-.14,.04),(0,.09),(.21,.097),(.43,.086)],'cloth',.04)
  start(lower);parents[lower]=upper;pivots[lower]=el
  limb(el,wr,[(0,.06),(.22,.064),(.58,.055),(1,.04)],sleeve,.05)
  if species not in ('troll','triton','undead'):
   armor='steelF' if unit=='gua' or species=='fairy' else 'leather'
   limb(el,wr,[(.15,.069),(.24,.071),(.71,.058),(.93,.049)],armor)
   for t,r in [(.20,.072),(.85,.052)]:
    limb(el,wr,[(t,r),(t+.035,r)],'gold' if unit=='gua' else 'hide')
   p=el.lerp(wr,.22);q=el.lerp(wr,.88)
   tube([(p.x,p.y-.071,p.z),(q.x,q.y-.052,q.z)],.0025,'hide')
  if species=='triton':
   for k in range(3):
    p=el.lerp(wr,.2+k*.24)
    add([(p.x,p.y,p.z),(p.x+s*.062,p.y+.01,p.z+.055),(p.x+s*.018,p.y,p.z-.028)],[(0,1,2)],'skin')
  start(palm);parents[palm]=lower;pivots[palm]=wr
  pc=Vector((s*.413,-.021,.925))
  handmat='bone' if species=='undead' else ('steelF' if unit=='gua' else ('leather' if unit in ('lan','cle') and species not in ('troll','triton') else 'skin'))
  ell(tuple(pc),(.038,.027,.056),handmat,14,8)
  for k,label in enumerate(('indice','medio','anular','meñique','pulgar')):
   finger='dedo_'+label+'_'+side;start(finger);parents[finger]=palm
   if k<4:
    a=Vector((s*(.387+k*.016),-.025,.896-.004*abs(1-k)))
    b=a+Vector((s*.003,-.008,-(.052-.005*abs(k-1))))
   else:a=Vector((s*.382,-.025,.938));b=Vector((s*.369,-.043,.905))
   pivots[finger]=a
   tube([tuple(a),tuple(a.lerp(b,.52)+Vector((0,-.003,0))),tuple(b)],[.0105,.0095,.0065],handmat,7)
def build(unit):
 global B
 B={}
 start('root');body(unit)
 if species=='fairy':wings()
 if unit=='arq':quiver()
 parents={};pivots={'root':Vector((0,0,0)),'cabeza':Vector((0,0,1.48))}
 start('cabeza');head(unit);parents['cabeza']='root'
 arms(unit,parents,pivots)
 if unit in ('lan','bal','gua'):
  start('escudo');shield(unit)
 # Convert normalized anatomy into faction proportions.
 width=1.28 if species in ('dwarf','troll') else (.87 if species in ('elf','fairy') else (1.09 if species=='giant' else 1))
 scale=H/(max(v[2] for v in HEADV)-.002)
 S=Matrix.Diagonal((scale*width,scale,scale,1))
 def T(v):return S@Vector(v)-Vector((0,0,.002*scale))
 if species in ('dwarf','troll'):
  # Broader, larger head, anchored at the crown.
  hb=B['cabeza']
  hb.v=[(x*1.15,y*1.10,1.75+(z-1.75)*1.18) for x,y,z in hb.v]
 objects={}
 specs={'fabric':(.87,0),'leather':(.72,0),'metal':(.43,.76),'gold':(.39,.72),
        'skin':(.73,0),'hair':(.81,0),'bone':(.76,0),'wing':(.29,.1),'mail':(.49,.75)}
 for kind,(rough,metal) in specs.items():
  if kind in mats:continue
  m=bpy.data.materials.new(kind);m.use_nodes=True
  nt=m.node_tree;p=nt.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
  vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='COLOR_0';nt.links.new(vc.outputs['Color'],p.inputs['Base Color'])
  if kind in ('fabric','leather','metal','gold','mail'):
   tex=nt.nodes.new('ShaderNodeTexImage');tex.image=MAIL if kind=='mail' else GRAIN
   normal=nt.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value={'fabric':.38,'leather':.32,'metal':.20,'gold':.15,'mail':.8}[kind]
   nt.links.new(tex.outputs['Color'],normal.inputs['Color']);nt.links.new(normal.outputs['Normal'],p.inputs['Normal'])
  if kind=='wing':
   nt.links.new(vc.outputs['Alpha'],p.inputs['Alpha']);m.surface_render_method='DITHERED'
  mats[kind]=m
 for name,b in B.items():
  full=F+'_'+unit
  if name=='escudo':
   obname=full+'_escudo';pivot=Vector((0,0,0));coords=[tuple(S@Vector(v)) for v in b.v]
  else:
   obname=full if name=='root' else full+'_'+name
   pivot=Vector((0,0,0)) if name=='root' else T(pivots[name])
   coords=[tuple(T(v)-pivot) for v in b.v]
  me=bpy.data.meshes.new(obname);me.from_pydata(coords,[],b.f);me.update()
  ob=bpy.data.objects.new(obname,me);bpy.context.collection.objects.link(ob)
  order=list(dict.fromkeys(b.k))
  for k in order:me.materials.append(mats[k])
  for p,k,sm in zip(me.polygons,b.k,b.s):p.material_index=order.index(k);p.use_smooth=sm
  uv=me.uv_layers.new(name='Surface UV')
  for poly in me.polygons:
   axis=max(range(3),key=lambda i:abs(poly.normal[i]))
   for li in poly.loop_indices:
    c=me.vertices[me.loops[li].vertex_index].co
    uu,vv=(c.y,c.z) if axis==0 else ((c.x,c.z) if axis==1 else (c.x,c.y))
    uv.data[li].uv=(uu/.18,vv/.18)
  ca=me.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
  ca.data.foreach_set('color',np.asarray(b.c,dtype=np.float32).ravel())
  me.color_attributes.active_color=ca
  if name!='escudo':ob.location=pivot
  else:ob.location=(.57*scale,0,1.0*scale)
  objects[name]=ob
 for name,parent in parents.items():
  ob=objects[name];ob.parent=objects[parent]
  ob.location=T(pivots[name])-(Vector((0,0,0)) if parent=='root' else T(pivots[parent]))
 for side,s in [('der',-1),('izq',1)]:
  ob=bpy.data.objects.new(F+'_'+unit+'_marker_'+side,None);bpy.context.collection.objects.link(ob)
  ob.empty_display_type='SPHERE';ob.empty_display_size=.012*scale
  ob.parent=objects['palma_'+side]
  ob.location=T((s*.413,-.021,.925))-T(pivots['palma_'+side])
  ob['palm_name']='mano_'+side
 # Decimate the root if necessary, retaining independently movable pieces.
 def triangles(ob):return sum(len(p.vertices)-2 for p in ob.data.polygons)
 total=sum(triangles(o) for n,o in objects.items() if n!='escudo')
 print('RAW',F,unit,total,'root',triangles(objects['root']),flush=True)
 if total>19500:
  ob=objects['root'];other=total-triangles(ob)
  bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
  tri=ob.modifiers.new('Triangles','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
  dec=ob.modifiers.new('Budget','DECIMATE');dec.ratio=max(.05,(19500-other)/triangles(ob))
  bpy.ops.object.modifier_apply(modifier=dec.name)
 total=sum(triangles(o) for n,o in objects.items() if n!='escudo')
 print('UNIT',F,unit,total,flush=True)
 assert total<20000,(unit,total)
 return objects['root'],objects.get('escudo')
# A small, seamless normal tile adds surface grain; all color stays in COLOR_0.
N=256
rr=np.random.default_rng(11)
h=rr.random((N,N)).astype(np.float32)
for _ in range(3):h=(h+np.roll(h,1,0)+np.roll(h,-1,0)+np.roll(h,1,1)+np.roll(h,-1,1))/5
yy,xx=np.mgrid[0:N,0:N]
h=h+.018*np.sin(xx*pi/2)*np.sin(yy*pi/2)
dx=(np.roll(h,-1,1)-np.roll(h,1,1))*2;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*2
norm=np.sqrt(1+dx*dx+dy*dy)
pix=np.stack((.5-dx/norm*.5,.5-dy/norm*.5,.5+.5/norm,np.ones_like(h)),axis=-1).astype(np.float32)
GRAIN=bpy.data.images.new('Grano superficial',width=N,height=N,alpha=True)
GRAIN.colorspace_settings.name='Non-Color';GRAIN.pixels.foreach_set(pix.ravel());GRAIN.pack()
# Interlocking ring relief for the bronze mail.
u=xx/N*10;v=yy/N*14;hh=np.zeros((N,N),np.float32)
for row in (-1,0,1):
 ri=np.floor(v)+row;dx=(u-(ri%2)*.5+.5)%1-.5;dy=v-(ri+.5)
 dist=np.sqrt(((dx+.16*dy*((ri%2)*2-1))/.46)**2+(dy/.58)**2)
 hh=np.maximum(hh,np.exp(-((dist-.78)/.18)**2))
dx=(np.roll(hh,-1,1)-np.roll(hh,1,1))*1.8;dy=(np.roll(hh,-1,0)-np.roll(hh,1,0))*1.8
nn=np.sqrt(1+dx*dx+dy*dy)
MAIL=bpy.data.images.new('Relieve de malla',width=N,height=N,alpha=True)
MAIL.colorspace_settings.name='Non-Color'
MAIL.pixels.foreach_set(np.stack((.5-dx/nn*.5,.5-dy/nn*.5,.5+.5/nn,np.ones_like(hh)),axis=-1).astype(np.float32).ravel());MAIL.pack()
mats={}
units={}
for unit in ('lan','arq','bal','gua','cle','exp'):units[unit]=build(unit)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=dest,export_format='GLB',export_yup=True,
 export_draco_mesh_compression_enable=False,export_animations=False)
# glTF permits duplicate node names. Blender's scene-wide unique names are
# replaced by the requested per-figure palm names in the exported JSON.
def fix_markers(path):
 data=open(path,'rb').read();magic,version,total=struct.unpack_from('<4sII',data,0)
 n,typ=struct.unpack_from('<II',data,12);j=json.loads(data[20:20+n])
 for node in j['nodes']:
  name=node.get('name','')
  if '_marker_' in name:node['name']='mano_'+name.rsplit('_',1)[-1]
 raw=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode()
 raw+=b' '*((-len(raw))%4);tail=data[20+n:]
 out=struct.pack('<4sII',magic,version,12+8+len(raw)+len(tail))+struct.pack('<II',len(raw),typ)+raw+tail
 open(path,'wb').write(out)
fix_markers(dest)
if renderdir:
 os.makedirs(renderdir,exist_ok=True)
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
 scene.render.resolution_x=2400;scene.render.resolution_y=800;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG';scene.render.image_settings.compression=35
 scene.world.color=(.14,.14,.14);scene.view_settings.view_transform='AgX'
 sc=H/1.75
 def light(loc,power,color,size,target):
  d=bpy.data.lights.new('Studio','AREA');d.energy=power*sc*sc;d.color=color;d.shape='DISK';d.size=size*sc
  o=bpy.data.objects.new('Studio',d);bpy.context.collection.objects.link(o);o.location=Vector(loc)*sc
  o.rotation_euler=(Vector(target)*sc-o.location).to_track_quat('-Z','Y').to_euler()
 light((-3,-5,7),1800,(1,.84,.67),7,(0,0,1))
 light((4,-3,5),1200,(.66,.79,1),6,(0,0,1))
 light((1,4,6),1800,(.75,.85,1),5,(0,0,1))
 camdata=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',camdata)
 bpy.context.collection.objects.link(cam);scene.camera=cam;camdata.type='ORTHO';camdata.ortho_scale=10.0*sc
 cam.location=(.15*sc,-22*sc,1.36*sc)
 cam.rotation_euler=(Vector((.15*sc,0,.96*sc))-cam.location).to_track_quat('-Z','Y').to_euler()
 # Renders arrange the six independent roots side by side for inspection.
 for label,ang in [('frente',0),('costado',pi/2),('atras',pi),('tres_cuartos',pi/4)]:
  for i,unit in enumerate(('lan','arq','bal','gua','cle','exp')):
   root,sh=units[unit];x=(i-2.5)*1.55*sc
   root.location=(x,0,0);root.rotation_euler=(0,0,ang)
   if sh:
    if unit=='bal':
     off=Vector((0,.23,1.04))*sc;rot=pi
    else:
     off=Vector((.56,0,1.0))*sc;rot=0
    R=Matrix.Rotation(ang,3,'Z')
    sh.location=Vector((x,0,0))+R@off;sh.rotation_euler=(0,0,ang+rot)
  scene.render.filepath=os.path.join(renderdir,F+'_'+label+'.png')
  bpy.ops.render.render(write_still=True)
