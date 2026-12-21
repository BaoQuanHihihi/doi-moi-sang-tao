import type { TopicDef } from '../../types'

const r = String.raw

/** Theo sách Kết nối tri thức: tỉ số lượng giác và hệ thức giữa cạnh, góc trong tam giác vuông. */
export const heThucLuong: TopicDef = {
  slug: 'he-thuc-luong',
  title: 'Hệ thức lượng trong tam giác vuông',
  skills: [
    {
      slug: 'ti-so-luong-giac',
      title: 'Tính các tỉ số lượng giác của góc nhọn',
      description: r`Trong tam giác vuông: $\sin$ bằng đối chia huyền, $\cos$ bằng kề chia huyền, $\tan$ bằng đối chia kề, $\cot$ bằng kề chia đối.`,
      examplePattern: r`Tam giác $ABC$ vuông tại $A$ có $AB = 3$, $AC = 4$, $BC = 5$. Tính $\sin B$, $\cos B$, $\tan B$, $\cot B$.`,
      errors: [
        {
          slug: 'nham-doi-ke',
          label: 'Nhầm cạnh đối với cạnh kề',
          wrongExample: r`$\sin B = \frac{AB}{BC} = \frac{3}{5}$`,
          tip: r`Cạnh đối của góc $B$ là cạnh không chứa $B$, tức $AC$: $\sin B = \frac{AC}{BC} = \frac{4}{5}$.`,
        },
        {
          slug: 'tan-nguoc',
          label: 'Lấy kề chia đối khi tính tan',
          wrongExample: r`$\tan B = \frac{AB}{AC} = \frac{3}{4}$`,
          tip: r`$\tan$ là đối chia kề: $\tan B = \frac{AC}{AB} = \frac{4}{3}$; $\frac{3}{4}$ là $\cot B$.`,
        },
      ],
    },
    {
      slug: 'goc-phu-nhau',
      title: 'Dùng tỉ số lượng giác của hai góc phụ nhau',
      description: r`Nếu $\alpha + \beta = 90^\circ$ thì $\sin \alpha = \cos \beta$, $\cos \alpha = \sin \beta$, $\tan \alpha = \cot \beta$, $\cot \alpha = \tan \beta$.`,
      examplePattern: r`Biết $\sin 35^\circ \approx 0{,}574$. Tính $\cos 55^\circ$.`,
      errors: [
        {
          slug: 'sin-bang-sin',
          label: 'Cho sin hai góc phụ nhau bằng nhau',
          wrongExample: r`$\sin 35^\circ = \sin 55^\circ$`,
          tip: r`Hai góc phụ nhau thì $\sin$ góc này bằng $\cos$ góc kia: $\sin 35^\circ = \cos 55^\circ$.`,
        },
        {
          slug: 'nham-bu-voi-phu',
          label: 'Nhầm góc phụ với góc bù',
          wrongExample: r`$\cos 55^\circ = \sin(180^\circ - 55^\circ)$`,
          tip: r`Phụ nhau là tổng $90^\circ$: $\cos 55^\circ = \sin(90^\circ - 55^\circ) = \sin 35^\circ \approx 0{,}574$.`,
        },
      ],
    },
    {
      slug: 'goc-dac-biet',
      title: 'Dùng tỉ số lượng giác của các góc đặc biệt',
      description: r`Nhớ và dùng giá trị $\sin$, $\cos$, $\tan$, $\cot$ của các góc $30^\circ$, $45^\circ$, $60^\circ$.`,
      examplePattern: r`Tính $\sin 30^\circ + \cos 60^\circ - \tan 45^\circ$.`,
      errors: [
        {
          slug: 'nham-30-60',
          label: 'Nhầm giá trị của góc 30° với góc 60°',
          wrongExample: r`$\sin 30^\circ = \frac{\sqrt{3}}{2}$`,
          tip: r`$\sin 30^\circ = \frac{1}{2}$, $\sin 60^\circ = \frac{\sqrt{3}}{2}$: góc nhọn lớn hơn thì $\sin$ lớn hơn.`,
        },
        {
          slug: 'tan-45',
          label: 'Nhớ sai giá trị tan 45°',
          wrongExample: r`$\tan 45^\circ = \frac{\sqrt{2}}{2}$`,
          tip: r`Tam giác vuông cân có hai cạnh góc vuông bằng nhau nên $\tan 45^\circ = 1$.`,
        },
      ],
    },
    {
      slug: 'may-tinh',
      title: 'Dùng máy tính cầm tay tính tỉ số lượng giác và tìm góc',
      description: r`Tính tỉ số lượng giác của góc cho trước và tìm góc nhọn khi biết một tỉ số lượng giác, làm tròn theo yêu cầu.`,
      examplePattern: r`Dùng máy tính cầm tay tính $\cos 37^\circ$ (làm tròn đến hàng phần nghìn) và tìm góc nhọn $\alpha$ biết $\tan \alpha = 1{,}5$ (làm tròn đến độ).`,
      errors: [
        {
          slug: 'che-do-radian',
          label: 'Tính khi máy đang ở chế độ radian',
          wrongExample: r`$\cos 37^\circ \approx 0{,}765$`,
          tip: r`Chuyển máy sang chế độ độ (Deg) trước: $\cos 37^\circ \approx 0{,}799$.`,
        },
        {
          slug: 'tim-goc-sai-phim',
          label: 'Bấm tan thay vì phím ngược khi tìm góc',
          wrongExample: r`$\tan \alpha = 1{,}5 \Rightarrow \alpha = \tan 1{,}5$`,
          tip: r`Tìm góc dùng phím ngược $\tan^{-1}$ (SHIFT tan): $\alpha \approx 56^\circ$.`,
        },
      ],
    },
    {
      slug: 'he-thuc-canh-goc',
      title: 'Tính cạnh nhờ hệ thức giữa cạnh và góc trong tam giác vuông',
      description: r`Cạnh góc vuông bằng cạnh huyền nhân $\sin$ góc đối (hoặc $\cos$ góc kề), bằng cạnh góc vuông kia nhân $\tan$ góc đối (hoặc $\cot$ góc kề).`,
      examplePattern: r`Tam giác $ABC$ vuông tại $A$ có $BC = 10$ cm, $\widehat{B} = 30^\circ$. Tính $AC$ và $AB$.`,
      errors: [
        {
          slug: 'chon-sai-ti-so',
          label: 'Chọn cos thay vì sin cho cạnh đối',
          wrongExample: r`$AC = BC \cdot \cos B = 10 \cdot \cos 30^\circ$`,
          tip: r`$AC$ đối diện góc $B$: $AC = BC \cdot \sin B = 10 \cdot \frac{1}{2} = 5$ cm.`,
        },
        {
          slug: 'chia-thay-nhan',
          label: 'Chia cho sin thay vì nhân',
          wrongExample: r`$AC = \frac{BC}{\sin B} = 20$ cm`,
          tip: r`Cạnh góc vuông luôn nhỏ hơn cạnh huyền: $AC = BC \cdot \sin B = 5$ cm.`,
        },
      ],
    },
    {
      slug: 'giai-tam-giac-vuong',
      title: 'Giải tam giác vuông',
      description: r`Từ hai yếu tố (trong đó có ít nhất một cạnh), tính tất cả các cạnh và góc còn lại của tam giác vuông.`,
      examplePattern: r`Giải tam giác $ABC$ vuông tại $A$, biết $AB = 6$ cm và $\widehat{C} = 40^\circ$ (độ dài làm tròn đến hàng phần trăm).`,
      errors: [
        {
          slug: 'giai-chua-du',
          label: 'Chưa tìm đủ các yếu tố còn lại',
          wrongExample: r`Chỉ tính $BC = \frac{6}{\sin 40^\circ} \approx 9{,}33$ cm rồi dừng`,
          tip: r`Giải tam giác là tìm hết: còn $\widehat{B} = 50^\circ$ và $AC = \frac{6}{\tan 40^\circ} \approx 7{,}15$ cm.`,
        },
        {
          slug: 'tan-sai-goc',
          label: 'Lập tan không đúng với góc đang xét',
          wrongExample: r`$AC = AB \cdot \tan C = 6 \cdot \tan 40^\circ$`,
          tip: r`$\tan C = \frac{AB}{AC}$ (đối chia kề của góc $C$), nên $AC = \frac{AB}{\tan C}$.`,
        },
      ],
    },
    {
      slug: 'ung-dung-thuc-te',
      title: 'Giải bài toán thực tế bằng tỉ số lượng giác',
      description: r`Tính chiều cao, khoảng cách, góc nghiêng trong thực tế (thang, cột cờ, góc nâng, góc hạ) bằng hệ thức giữa cạnh và góc.`,
      examplePattern: r`Một chiếc thang dài $4$ m đặt nghiêng, tạo với mặt đất góc $65^\circ$. Đầu thang ở độ cao bao nhiêu mét (làm tròn đến hàng phần trăm)?`,
      errors: [
        {
          slug: 'cos-thay-sin',
          label: 'Dùng cos cho cạnh đối diện góc',
          wrongExample: r`$h = 4 \cdot \cos 65^\circ \approx 1{,}69$ m`,
          tip: r`Chiều cao đối diện góc $65^\circ$: $h = 4 \cdot \sin 65^\circ \approx 3{,}63$ m.`,
        },
        {
          slug: 'goc-nang-sai',
          label: 'Xác định sai góc nâng',
          wrongExample: r`Góc nâng $30^\circ$ được vẽ là góc giữa tia nhìn và phương thẳng đứng`,
          tip: r`Góc nâng (góc hạ) là góc giữa tia nhìn và phương nằm ngang.`,
        },
      ],
    },
  ],
}
